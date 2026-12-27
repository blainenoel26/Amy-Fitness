export function Mark({ scale }: { scale: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f766e",
        color: "#ffffff",
        fontSize: 210 * scale,
        fontWeight: 800,
        letterSpacing: -6 * scale,
      }}
    >
      Amy
    </div>
  );
}
