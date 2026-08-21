function StatusText({ status, className = "" }) {
  const message = status?.message || "";
  const type = status?.type || "";
  const classes = `status-text ${type} ${className}`.trim();
  return <p className={classes}>{message}</p>;
}

export default StatusText;
