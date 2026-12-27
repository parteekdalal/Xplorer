import { FloatingWindow } from "../FloatingWindow";

export default function Settings({ methods }) {
  return (
    <FloatingWindow methods={methods} id="settings">
      <h1 id="title">Settings</h1>
    </FloatingWindow>
  )
}