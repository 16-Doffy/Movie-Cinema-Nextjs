export const styles = {
  container: {
    maxWidth: 850,
    margin: "40px auto",
  },
  title: {
    textAlign: "center" as const,
    color: "#fff",
    fontWeight: 700,
    fontSize: 28,
    marginBottom: 24,
  },
  foodContainer: {
    border: "2px solid #e53955",
    borderRadius: 20,
    padding: 24,
    boxSizing: "border-box" as const,
    background: "transparent",
  },
  table: {
    width: "100%",
    borderRadius: 16,
    padding: 0,
    borderCollapse: "separate" as const,
    borderSpacing: 0,
    background: "transparent",
  },
  tableHeader: {
    color: "#fff",
    fontWeight: 700,
    padding: 12,
  },
  tableHeaderLeft: {
    color: "#fff",
    fontWeight: 700,
    padding: 12,
    textAlign: "left" as const,
  },
  tableRow: {
    borderBottom: "1px solid #333",
  },
  foodItemCell: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  foodImage: {
    width: 48,
    height: 48,
    objectFit: "contain" as const,
  },
};