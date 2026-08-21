function Modal({ open, onClose, cardClassName = "", children, labelledBy }) {
  return (
    <section className={`panel ${open ? "open" : ""}`} aria-hidden={!open} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`panel-card ${cardClassName}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </div>
    </section>
  );
}

export default Modal;
