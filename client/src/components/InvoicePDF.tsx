// import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

// // 🟢 PDF Styles (80mm width thermal receipt)
// const styles = StyleSheet.create({
//   page: { padding: 10, fontSize: 8, fontFamily: "Helvetica", color: "#000" },
//   header: { marginBottom: 10, textAlign: "center" },
//   title: { fontSize: 14, fontWeight: "bold", marginBottom: 2 },
//   subtitle: { fontSize: 8, color: "#333", marginBottom: 2 },
//   line: { borderBottomWidth: 1, borderBottomColor: "#000", marginTop: 5, marginBottom: 5 },
//   sectionInfo: { marginBottom: 10 },
//   textLine: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
//   table: { width: "100%", marginBottom: 10 },
//   tableHeader: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#000", paddingBottom: 2, marginBottom: 2 },
//   tableRow: { flexDirection: "row", marginBottom: 2 },
//   colItem: { width: "50%" },
//   colQty: { width: "15%", textAlign: "center" },
//   colPrice: { width: "15%", textAlign: "right" },
//   colTotal: { width: "20%", textAlign: "right" },
//   totalsArea: { borderTopWidth: 1, borderTopColor: "#000", paddingTop: 5, marginTop: 5 },
//   totalsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
//   grandTotal: { fontSize: 10, fontWeight: "bold" },
//   footer: { textAlign: "center", marginTop: 10 },
//   footerText: { fontSize: 7, color: "#333", marginBottom: 1 },
// });

// interface InvoicePDFProps {
//   order: any;
//   items: any[];
//   customer: any;
//   paymentMethod: string;
//   total: number;
// }

// const InvoicePDF = ({ order, items, customer, paymentMethod, total }: InvoicePDFProps) => (
//   <Document>
//     <Page size={[226.77, 600]} style={styles.page}>
//       <View style={styles.header}>
//         <Text style={styles.title}>JAWAD & WAQAR</Text>
//         <Text style={styles.subtitle}>Premium Steel & Iron Works </Text>
//         <View style={styles.line} />
//       </View>

//       <View style={styles.sectionInfo}>
//         <View style={styles.textLine}>
//           <Text>Invoice #:</Text>
//           <Text>{order?.order_number || order?.invoice_number || "N/A"}</Text>
//         </View>
//         <View style={styles.textLine}>
//           <Text>Date:</Text>
//           <Text>{new Date(order?.created_at || Date.now()).toLocaleDateString()} {new Date(order?.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
//         </View>
//         <View style={styles.textLine}>
//           <Text>Customer:</Text>
//           <Text>{customer?.name || "Walk-in Customer"}</Text>
//         </View>
//         <View style={styles.textLine}>
//           <Text>Pay Mode:</Text>
//           <Text>{paymentMethod || "Cash"}</Text>
//         </View>
//       </View>

//       <View style={styles.table}>
//         <View style={styles.tableHeader}>
//           <Text style={styles.colItem}>Item</Text>
//           <Text style={styles.colQty}>Qty</Text>
//           <Text style={styles.colPrice}>Price</Text>
//           <Text style={styles.colTotal}>Total</Text>
//         </View>
//         {items.map((item: any, i: number) => (
//           <View key={i} style={styles.tableRow}>
//             <Text style={styles.colItem}>{item.name}</Text>
//             <Text style={styles.colQty}>{item.quantity}</Text>
//             <Text style={styles.colPrice}>{Number(item.unit_price).toLocaleString()}</Text>
//             <Text style={styles.colTotal}>{(Number(item.unit_price) * item.quantity).toLocaleString()}</Text>
//           </View>
//         ))}
//       </View>

//       <View style={styles.totalsArea}>
//         <View style={styles.totalsRow}>
//           <Text style={styles.grandTotal}>Grand Total:</Text>
//           <Text style={styles.grandTotal}>Rs {total.toLocaleString()}</Text>
//         </View>
//       </View>

//       <View style={styles.footer}>
//         <Text style={styles.footerText}>Thank you for your business!</Text>
//         <Text style={styles.footerText}>This is a computer generated invoice</Text>
//       </View>
//     </Page>
//   </Document>
// );

// export default InvoicePDF;


import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

// 🟢 Thermal Receipt/Slip Styles (80mm width)
const styles = StyleSheet.create({
  page: {
    padding: 10,
    fontSize: 9,
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
  },
  header: {
    textAlign: "center",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    borderBottomStyle: "dashed",
    paddingBottom: 8,
  },
  storeName: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  storeInfo: {
    fontSize: 7,
    color: "#555",
    marginBottom: 1,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    borderBottomStyle: "dashed",
    marginVertical: 6,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  invoiceInfo: {
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    borderBottomStyle: "dashed",
    paddingBottom: 3,
    marginBottom: 4,
    fontWeight: "bold",
    fontSize: 8,
  },
  tableRow: {
    flexDirection: "row",
    marginBottom: 3,
    fontSize: 8,
  },
  colItem: {
    width: "45%",
  },
  colQty: {
    width: "15%",
    textAlign: "center",
  },
  colPrice: {
    width: "18%",
    textAlign: "right",
  },
  colTotal: {
    width: "22%",
    textAlign: "right",
  },
  totals: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#000",
    borderTopStyle: "dashed",
    paddingTop: 6,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
    fontSize: 9,
  },
  grandTotal: {
    fontSize: 11,
    fontWeight: "bold",
  },
  footer: {
    textAlign: "center",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#000",
    borderTopStyle: "dashed",
    paddingTop: 8,
  },
  footerText: {
    fontSize: 7,
    color: "#555",
    marginBottom: 2,
  },
  thankYou: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 6,
  },
});

interface InvoicePDFProps {
  order: any;
  items: any[];
  customer: any;
  paymentMethod: string;
  total: number;
}

const InvoicePDF = ({ order, items, customer, paymentMethod, total }: InvoicePDFProps) => (
  <Document>
    <Page size={[226, "auto"]} style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.storeName}>JAWAD & WAQAR</Text>
        <Text style={styles.storeInfo}>Premium Steel & Iron Works</Text>
        <Text style={styles.storeInfo}>Shop # A-16, Qazafi Market, Korangi # 6, Karachi</Text>
        <Text style={styles.storeInfo}>Tel: +92 333 2188894</Text>
      </View>

      {/* Invoice Info */}
      <View style={styles.invoiceInfo}>
        <View style={styles.row}>
          <Text>Invoice #:</Text>
          <Text>{order?.order_number || order?.invoice_number || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text>Date:</Text>
          <Text>
            {new Date(order?.created_at || Date.now()).toLocaleString()}
          </Text>
        </View>
        <View style={styles.row}>
          <Text>Customer:</Text>
          <Text>{customer?.name || "Walk-in Customer"}</Text>
        </View>
        {customer?.phone && (
          <View style={styles.row}>
            <Text>Phone:</Text>
            <Text>{customer.phone}</Text>
          </View>
        )}
        <View style={styles.row}>
          <Text>Pay Mode:</Text>
          <Text>{paymentMethod || "Cash"}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={styles.colItem}>Item</Text>
        <Text style={styles.colQty}>Qty</Text>
        <Text style={styles.colPrice}>Price</Text>
        <Text style={styles.colTotal}>Total</Text>
      </View>

      {/* Cart Items */}
      {items.map((item: any, i: number) => (
        <View key={i} style={styles.tableRow}>
          <Text style={styles.colItem}>
            {item.name?.length > 20
              ? item.name.substring(0, 18) + ".."
              : item.name || "N/A"}
          </Text>
          <Text style={styles.colQty}>{item.quantity}</Text>
          <Text style={styles.colPrice}>
            PKR {Number(item.unit_price).toLocaleString()}
          </Text>
          <Text style={styles.colTotal}>
            PKR {(Number(item.unit_price) * item.quantity).toLocaleString()}
          </Text>
        </View>
      ))}

      <View style={styles.divider} />

      {/* Totals */}
      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <Text>Subtotal:</Text>
          <Text>PKR {total.toLocaleString()}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text>Tax (0%):</Text>
          <Text>PKR 0</Text>
        </View>
        <View style={[styles.totalRow, styles.grandTotal]}>
          <Text>GRAND TOTAL:</Text>
          <Text>PKR {total.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.thankYou}>Thank You!</Text>
        <Text style={styles.footerText}>Premium Steel & Iron Products</Text>
        <Text style={styles.footerText}>No refunds without original receipt</Text>
        <Text style={styles.footerText}>** This is a computer generated receipt **</Text>
      </View>
    </Page>
  </Document>
);

export default InvoicePDF;