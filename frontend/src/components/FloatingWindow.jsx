import { createPortal } from "react-dom";

export function FloatingWindow({ methods, children, ...props }) {
  return (
    <>
      <div className="floating-window" {...props}>
        {children}
      </div>
      { createPortal(<div className="overlay" onClick={methods.close} />, document.body ) }
    </>
  );
}