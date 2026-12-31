export function Cat() {
  return (
    <svg
      className="cat"
      viewBox="0 0 20 16"
      aria-hidden="true"
      fill="currentColor"
      stroke="none"
      shapeRendering="crispEdges"
    >
      <path d="M2 1h2v2h2v2h5V3h2V1h2v12h2V9h2v5h-2v1H2z" />
      <path className="eyes" fill="var(--bg)" d="M5 7h2v3H5zm5 0h2v3h-2z" />
    </svg>
  );
}
