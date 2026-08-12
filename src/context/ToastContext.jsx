import toast, { Toaster as ReactHotToaster } from 'react-hot-toast';

// Safe wrapper around react-hot-toast that supports (message, titleOrOpts)
export function useToast() {
  return {
    success: (msg, titleOrOpts) => {
      const opts = typeof titleOrOpts === 'object' ? titleOrOpts : (titleOrOpts ? { id: String(titleOrOpts) } : {});
      return toast.success(msg, opts);
    },
    error: (msg, titleOrOpts) => {
      const opts = typeof titleOrOpts === 'object' ? titleOrOpts : (titleOrOpts ? { id: String(titleOrOpts) } : {});
      return toast.error(msg, { duration: 5000, ...opts });
    },
    warning: (msg, titleOrOpts) => {
      const opts = typeof titleOrOpts === 'object' ? titleOrOpts : (titleOrOpts ? { id: String(titleOrOpts) } : {});
      return toast(msg, { icon: '⚠️', duration: 4000, ...opts });
    },
    info: (msg, titleOrOpts) => {
      const opts = typeof titleOrOpts === 'object' ? titleOrOpts : (titleOrOpts ? { id: String(titleOrOpts) } : {});
      return toast(msg, { icon: 'ℹ️', duration: 4000, ...opts });
    },
    dismiss: (id) => toast.dismiss(id),
  };
}

export const Toaster = ReactHotToaster;
