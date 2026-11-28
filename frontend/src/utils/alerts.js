import Swal from "sweetalert2";
import "./alerts.css";

const basePopupClasses = {
  popup: "swal-saas-popup",
  title: "swal-saas-title",
  htmlContainer: "swal-saas-text",
  actions: "swal-saas-actions",
  cancelButton: "swal-saas-cancel",
};

export const extractErrorMessage = (
  error,
  defaultMsg = "Something went wrong. Please try again."
) => {
  if (!error) return defaultMsg;

  if (typeof error === "string") {
    return error;
  }

  const data = error.response?.data;
  if (data) {
    if (typeof data === "string") {
      return data;
    }
    if (data.message && typeof data.message === "string") {
      return data.message;
    }
    if (data.detail && typeof data.detail === "string") {
      return data.detail;
    }
    if (data.error && typeof data.error === "string") {
      return data.error;
    }

    const targetObj =
      data.errors && typeof data.errors === "object" ? data.errors : data;

    if (typeof targetObj === "object") {
      const entries = Object.entries(targetObj);
      if (entries.length > 0) {
        const [field, messages] = entries[0];
        const msg = Array.isArray(messages) ? messages[0] : messages;
        if (typeof msg === "string") {
          if (field === "non_field_errors" || field === "detail") {
            return msg;
          }
          const cleanField = field.replace(/_/g, " ");
          return `${cleanField.charAt(0).toUpperCase() + cleanField.slice(1)}: ${msg}`;
        }
      }
    }
  }

  if (error.message && typeof error.message === "string") {
    return error.message;
  }

  return defaultMsg;
};

export const showSuccess = (message, title = "Success") => {
  return Swal.fire({
    icon: "success",
    title,
    text: message,
    confirmButtonText: "Continue",
    buttonsStyling: false,
    customClass: {
      ...basePopupClasses,
      confirmButton: "swal-saas-confirm",
    },
  });
};

export const showError = (message, title = "Unable to complete action") => {
  return Swal.fire({
    icon: "error",
    title,
    text: message,
    confirmButtonText: "Got it",
    buttonsStyling: false,
    customClass: {
      ...basePopupClasses,
      confirmButton: "swal-saas-confirm-navy",
    },
  });
};

export const showWarning = (message, title = "Attention") => {
  return Swal.fire({
    icon: "warning",
    title,
    text: message,
    confirmButtonText: "Understand",
    buttonsStyling: false,
    customClass: {
      ...basePopupClasses,
      confirmButton: "swal-saas-confirm-navy",
    },
  });
};

export const showConfirm = (
  message,
  title = "Confirm Action",
  confirmText = "Confirm"
) => {
  return Swal.fire({
    icon: "question",
    title,
    text: message,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",
    reverseButtons: true,
    buttonsStyling: false,
    customClass: {
      ...basePopupClasses,
      confirmButton: "swal-saas-confirm",
    },
  });
};

export const showDeleteConfirm = (
  itemLabel = "this item",
  details = "This action cannot be undone and the record will be permanently removed."
) => {
  return Swal.fire({
    icon: "warning",
    title: `Delete ${itemLabel}?`,
    text: details,
    showCancelButton: true,
    confirmButtonText: "Delete Permanently",
    cancelButtonText: "Keep It",
    reverseButtons: true,
    buttonsStyling: false,
    customClass: {
      ...basePopupClasses,
      confirmButton: "swal-saas-confirm-danger",
    },
  });
};

export const showLoading = (message = "Processing your request...") => {
  return Swal.fire({
    title: message,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    buttonsStyling: false,
    customClass: {
      popup: "swal-saas-popup",
      title: "swal-saas-title",
    },
    didOpen: () => {
      Swal.showLoading();
    },
  });
};

export const closeAlert = () => {
  Swal.close();
};

const ToastMixin = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: {
    popup: "swal-saas-toast",
  },
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export const showToast = (message, icon = "success") => {
  return ToastMixin.fire({
    icon,
    title: message,
  });
};
