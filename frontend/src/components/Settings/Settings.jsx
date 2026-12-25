import { createPortal } from "react-dom";

export default function Settings({ methods }) {
  return (
    <>
      <section id="settings">
        <h1 id="title">Settings</h1>
        
      </section>
      { createPortal(<div className="overlay" onClick={methods.close} />, document.body ) }
    </>
  )
}