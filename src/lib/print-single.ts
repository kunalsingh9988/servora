/**
 * Print one element instead of the whole page: mark it .print-target on a
 * printing-single body, call the native print flow, then restore. Print CSS
 * in globals.css isolates the target. afterprint fires on confirm AND cancel.
 */
export function printSingleElement(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  document.body.classList.add("printing-single");
  el.classList.add("print-target");
  const cleanup = () => {
    document.body.classList.remove("printing-single");
    el.classList.remove("print-target");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.print();
}
