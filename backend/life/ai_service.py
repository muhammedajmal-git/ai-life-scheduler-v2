import json
import logging
import re
import time

from django.conf import settings

logger = logging.getLogger(__name__)
GEMINI_MODEL = "gemini-flash-lite-latest"
TRANSIENT_MARKERS = ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED", "TIMEOUT")


def _generate_gemini_content(prompt, max_attempts=2):
    """Call Gemini API with transient retry handling; returns text or None on fallback."""
    api_key = (getattr(settings, "GEMINI_API_KEY", "") or "").strip()
    if not api_key:
        logger.info("GEMINI_API_KEY is not configured; using fallback response.")
        return None

    if api_key.startswith("AQ."):
        logger.warning(
            "GEMINI_API_KEY starts with 'AQ.', which is not supported by Gemini API key auth; using fallback response."
        )
        return None

    from google import genai

    for attempt in range(1, max_attempts + 1):
        try:
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt,
            )
            if response and response.text:
                return response.text
            logger.warning("Gemini returned an empty response on attempt %s.", attempt)
        except Exception as exc:
            error_upper = str(exc).upper()
            is_transient = any(marker in error_upper for marker in TRANSIENT_MARKERS)
            if is_transient and attempt < max_attempts:
                logger.warning(
                    "Transient Gemini API failure on attempt %s/%s: %s",
                    attempt,
                    max_attempts,
                    exc,
                )
                time.sleep(1.5)
                continue
            logger.exception("Gemini API call failed on attempt %s/%s: %s", attempt, max_attempts, exc)
            break

    return None


def get_gemini_response(prompt):
    text = _generate_gemini_content(prompt)
    if text:
        return text

    return (
        "Here are personalized productivity recommendations based on your schedule:\n\n"
        "• **Priority Time-Block:** Protect your declared focus hours during your peak energy window.\n"
        "• **Habit Stacking:** Anchor your key habits immediately after your morning routine.\n"
        "• **Recovery & Wellness:** Maintain your target sleep and hydration targets to support consistent high performance.\n\n"
        "Would you like me to generate a complete structured Life Plan with actionable tasks and goals for your calendar?"
    )


def generate_structured_life_plan(profile):
    """Generate a personalized, structured life plan JSON based on the user's LifeProfile."""
    ai_mode = profile.ai_mode or "balanced"

    prompt = f"""
You are an expert AI Life Planning & Scheduling Architect.
Analyze the user's LifeProfile below and generate a realistic, structured, intelligent life plan.

USER LIFE PROFILE:
- Date of Birth: {profile.date_of_birth}
- Occupation: {profile.occupation}
- City: {profile.city}
- Wake-up Time: {profile.wake_up_time}
- Sleep Time: {profile.sleep_time}
- Work Hours: {profile.work_start_time} to {profile.work_end_time} ({profile.work_hours} hours)
- Main Goal: {profile.main_goal}
- Secondary Goal: {profile.secondary_goal}
- Daily Focus Hours: {profile.daily_focus_hours}
- Good Habits: {profile.good_habits}
- Bad Habits: {profile.bad_habits}
- Exercise Type: {profile.exercise_type} ({profile.exercise_duration} min)
- Diet Type: {profile.diet_type}
- Daily Water Goal: {profile.water_intake_goal} glasses
- Target Sleep Hours: {profile.sleep_hours_target}
- Study Hours: {profile.study_hours}
- Stress Level: {profile.stress_level}
- Meditation Time: {profile.meditation_time} min
- Preferred Work Time: {profile.preferred_work_time}
- AI Mode: {ai_mode} (Strict = tightly timed schedule; Balanced = sustainable productivity & rest; Flexible = adaptive buffers)

INSTRUCTIONS:
Return ONLY a valid JSON object (no markdown surrounding it, no backticks, just pure parseable JSON).
The JSON must adhere to this exact schema:
{{
  "explanation": "Short summary explaining how this plan fits their routine and {ai_mode} mode.",
  "goals": [
    {{
      "title": "Goal title derived from main/secondary goals",
      "description": "Specific actionable milestone",
      "category": "Career / Health / Personal Growth",
      "priority": "high",
      "target_days": 30
    }}
  ],
  "tasks": [
    {{
      "title": "Actionable task name",
      "description": "Task context",
      "day_offset": 0,
      "start_time": "09:00:00",
      "end_time": "10:30:00",
      "priority": "high",
      "related_goal_title": "Matches one of the goal titles above"
    }}
  ],
  "habits": [
    {{
      "title": "Habit name",
      "description": "Why and when to do it",
      "frequency": "daily",
      "target_days": 7
    }}
  ],
  "time_blocks": [
    {{
      "period": "Morning Focus",
      "activity": "Deep work on main goal",
      "start_time": "09:00",
      "end_time": "11:00"
    }}
  ],
  "recommendations": {{
    "water_intake_goal": {profile.water_intake_goal or 8},
    "sleep_hours_target": {float(profile.sleep_hours_target or 8.0)},
    "exercise_duration": {profile.exercise_duration or 30},
    "meditation_time": {profile.meditation_time or 10}
  }}
}}
Generate 2 to 3 realistic goals, 4 to 6 scheduled tasks for today (day_offset 0) and tomorrow (day_offset 1), 2 to 3 habits, and 3 to 4 daily time blocks respecting their work hours ({profile.work_start_time} - {profile.work_end_time}).
"""

    raw_text = _generate_gemini_content(prompt)
    if raw_text:
        try:
            cleaned = raw_text.strip()
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
            cleaned = re.sub(r"\s*```$", "", cleaned)
            parsed = json.loads(cleaned)
            if isinstance(parsed, dict) and "goals" in parsed and "tasks" in parsed:
                return parsed
            logger.warning("Gemini plan JSON missed expected 'goals'/'tasks' keys; using fallback plan.")
        except Exception as exc:
            logger.warning("Failed to parse Gemini structured life plan JSON: %s", exc)

    main_goal_title = profile.main_goal.strip() if profile.main_goal else "Master Core Competencies"
    secondary_goal_title = profile.secondary_goal.strip() if profile.secondary_goal else "Daily Health & Well-being"

    work_start = str(profile.work_start_time)[:5] if profile.work_start_time else "09:00"
    work_end = str(profile.work_end_time)[:5] if profile.work_end_time else "17:00"
    wake_time = str(profile.wake_up_time)[:5] if profile.wake_up_time else "07:00"

    return {
        "explanation": (
            f"Plan generated tailored to your {ai_mode.capitalize()} mode, built around your waking hour ({wake_time}) "
            f"and work schedule ({work_start} - {work_end}). Designed for steady progress without burnout."
        ),
        "goals": [
            {
                "title": main_goal_title[:80],
                "description": f"Achieve major progress in {profile.occupation or 'your professional pursuits'} through scheduled deep focus blocks.",
                "category": "Career",
                "priority": "high",
                "target_days": 45,
            },
            {
                "title": secondary_goal_title[:80],
                "description": "Establish daily consistency in productivity, hydration, and restful recovery.",
                "category": "Health",
                "priority": "medium",
                "target_days": 30,
            },
        ],
        "tasks": [
            {
                "title": f"Deep Focus: {main_goal_title[:40]}",
                "description": f"Dedicated work session aligned with your daily focus target ({profile.daily_focus_hours or 3} hours).",
                "day_offset": 0,
                "start_time": f"{work_start}:00" if len(work_start) == 5 else "09:30:00",
                "end_time": "11:00:00",
                "priority": "high",
                "related_goal_title": main_goal_title[:80],
            },
            {
                "title": "Hydration & Active Break",
                "description": f"Drink water (target: {profile.water_intake_goal or 8} glasses) and stretch for 10 minutes.",
                "day_offset": 0,
                "start_time": "11:30:00",
                "end_time": "11:45:00",
                "priority": "medium",
                "related_goal_title": secondary_goal_title[:80],
            },
            {
                "title": "Skill Study & Execution",
                "description": "Progress on secondary priorities and review daily milestones.",
                "day_offset": 0,
                "start_time": "14:00:00",
                "end_time": "15:30:00",
                "priority": "medium",
                "related_goal_title": main_goal_title[:80],
            },
            {
                "title": f"{profile.exercise_type.capitalize() if profile.exercise_type and profile.exercise_type != 'none' else 'Movement'} Session",
                "description": f"Complete daily physical workout ({profile.exercise_duration or 30} minutes) for mental clarity.",
                "day_offset": 0,
                "start_time": "18:00:00",
                "end_time": "18:45:00",
                "priority": "medium",
                "related_goal_title": secondary_goal_title[:80],
            },
            {
                "title": "Next Day Planning & Wind-Down",
                "description": "Review completed tasks, log water and sleep, and prepare for rest.",
                "day_offset": 0,
                "start_time": "21:30:00",
                "end_time": "22:00:00",
                "priority": "low",
                "related_goal_title": secondary_goal_title[:80],
            },
        ],
        "habits": [
            {
                "title": "Morning Hydration (2 Glasses)",
                "description": "Drink fresh water immediately upon waking to kickstart metabolism.",
                "frequency": "daily",
                "target_days": 7,
            },
            {
                "title": f"{profile.daily_focus_hours or 3} Hours Uninterrupted Deep Focus",
                "description": "Maintain focused work blocks with screen notifications muted.",
                "frequency": "daily",
                "target_days": 5,
            },
            {
                "title": "Consistent Sleep Routine",
                "description": f"Maintain bedtime to ensure your {profile.sleep_hours_target or 8} hours target is achieved.",
                "frequency": "daily",
                "target_days": 7,
            },
        ],
        "time_blocks": [
            {
                "period": "Morning Routine",
                "activity": f"Wake up at {wake_time}, hydrate, light movement & breakfast",
                "start_time": wake_time,
                "end_time": work_start,
            },
            {
                "period": "Core Focus Window",
                "activity": f"Main priorities and {main_goal_title[:30]}",
                "start_time": work_start,
                "end_time": "13:00",
            },
            {
                "period": "Afternoon Work & Execution",
                "activity": "Secondary tasks, reviews, and collaboration",
                "start_time": "14:00",
                "end_time": work_end,
            },
            {
                "period": "Evening Wellness & Rest",
                "activity": f"{profile.exercise_type or 'Workout'}, dinner, reading and relaxation",
                "start_time": "18:00",
                "end_time": str(profile.sleep_time)[:5] if profile.sleep_time else "23:00",
            },
        ],
        "recommendations": {
            "water_intake_goal": int(profile.water_intake_goal or 8),
            "sleep_hours_target": float(profile.sleep_hours_target or 8.0),
            "exercise_duration": int(profile.exercise_duration or 30),
            "meditation_time": int(profile.meditation_time or 10),
        },
    }
