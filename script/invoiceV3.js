// const baseUrl = "https://localhost:7230"; // environment.baseUrl
const baseUrl = "https://drishti2.godrejcp.biz/api_test"; // environment.baseUrl

// Get query parameter (?inv=xxxx)
const urlParams = new URLSearchParams(window.location.search);
const invoiceCode = urlParams.get("inv");

if (!invoiceCode) {
  alert("No invoice code provided in URL. Example: invoice.html?invoice=1005475968");
} else {
  fetchInvoiceItems(invoiceCode);
}

function fetchInvoiceItems(code) {
  $.ajax({
    url: `${baseUrl}/Operation/Sale/GetInvoiceDetailsByNumber?invoiceCode=${code}`,
    method: "GET",
    headers: {
      "X-API-Key": "Gd29iamVjdCBIVE1MSW5wdXRFbGVtZW50XVtvYmplY3QgSFRNTElucHV0RWxlbWVudF0Drishty="
    },
    success: function (data) {
      // console.log("API Response:", data);

      if (!data || !data.data || !data.info) {
        alert("Invalid response format from API");
        return;
      }

      const info = data.info;
      const invoiceItems = data.data;

      // Fill invoice info
      $("#soldToName").text(info.name || '');
      $("#soldToAddress").text(info.address || '');
      $("#poNumber").text(info.poNumber || '');
      $("#invoiceReference").text(info.invoiceReference || '');
      $("#invoiceDate").text(formatDate(info.invoiceDate));
      $("#orderNumber").text(info.orderNumber || '');
      $("#orderDate").text(formatDate(info.orderDate));
      $("#invoiceCode").text(info.invoiceCode || '');

      // Fill invoice items
      const tbody = $("#invoiceItemsBody");
      tbody.empty();
      let totalNetAmount = 0;
      let totalVATAmount = 0;
      let totalAmount = 0;

      if (invoiceItems.length === 0) {
        tbody.html(`<tr><td colspan="7" class="text-center">No Data Found</td></tr>`);
      } else {
        invoiceItems.forEach(item => {
          totalNetAmount += item.netAmount || 0;
          totalVATAmount += item.vatAmount || 0;
          totalAmount += item.totalAmount || 0;
          const row = `
            <tr>
              <td>${item.materialCode || ''}</td>
              <td class="text-start">${item.name || ''}</td>
              <td class="text-end">${Number(item.quantityInCS ?? 0).toFixed(2)}</td>
              <td class="text-end">${Number(item.quantity ?? 0).toFixed(2)}</td>
              <td class="text-end">${Number(item.netAmount ?? 0).toFixed(2)}</td>
              <td class="text-end">${Number(item.vatAmount ?? 0).toFixed(2)}</td>
              <td class="text-end">${Number(item.totalAmount ?? 0).toFixed(2)}</td>
            </tr>
          `;
          tbody.append(row);
        });

        // Totals
        tbody.append(`
          <tr>
            <td colspan="6" class="text-end fw-bold">Total Amount :</td>
            <td class="text-end">${Number(totalAmount??0).toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="6" class="text-end fw-bold">Total VAT:</td>
            <td class="text-end">${Number(totalVATAmount??0).toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="6" class="text-end fw-bold">Total Net Sales:</td>
            <td class="text-end">${Number(totalNetAmount??0).toFixed(2)}</td>
          </tr>
        `);
      }
    },
    error: function (xhr, status, error) {
      // console.error("Error fetching invoice:", error);
      alert("Failed to load invoice data. See console for details.");
    }
  });
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB"); // dd/mm/yyyy
}

//PDF Download
function downloadPDF() {
  const data = document.getElementById('invoice');
  html2canvas(data, { scale: 2, useCORS: true, allowTaint: true,backgroundColor: '#ffffff' }).then(canvas => {
    const imgWidth = 210; // mm
    const pageHeight = 297; // mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jspdf.jsPDF('p', 'mm', 'a4');

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`invoice-${Date.now()}.pdf`);
  });
}
// function downloadPDF() {
//   const data = document.getElementById('invoice');

//   // Save old styles
//   const oldOverflow = data.style.overflow;
//   const oldHeight = data.style.height;

//   // Show full content before capture
//   data.style.overflow = 'visible';
//   data.style.height = 'auto';

//   html2canvas(data, { scale: 4, useCORS: true, allowTaint: true }).then(canvas => {
//     const imgWidth = 210; // mm
//     const pageHeight = 297; // mm
//     const imgHeight = (canvas.height * imgWidth) / canvas.width;
//     const imgData = canvas.toDataURL('image/png');
//     const pdf = new jspdf.jsPDF('p', 'mm', 'a4');

//     let heightLeft = imgHeight;
//     let position = 0;

//     pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
//     heightLeft -= pageHeight;

//     while (heightLeft > 0) {
//       position = heightLeft - imgHeight;
//       pdf.addPage();
//       pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
//       heightLeft -= pageHeight;
//     }

//     pdf.save(`invoice-${Date.now()}.pdf`);

//     // Restore old styles
//     data.style.overflow = oldOverflow;
//     data.style.height = oldHeight;
//   });
// }
// PDF Download with autoTable
// function downloadPDF() {
//   const doc = new jspdf.jsPDF();
  
//   // Invoice header information
//   const info = {
//     name: $("#soldToName").text(),
//     address: $("#soldToAddress").text(),
//     poNumber: $("#poNumber").text(),
//     invoiceReference: $("#invoiceReference").text(),
//     invoiceDate: $("#invoiceDate").text(),
//     orderNumber: $("#orderNumber").text(),
//     orderDate: $("#orderDate").text(),
//     invoiceCode: $("#invoiceCode").text()
//   };
  
//   // Add invoice header
//   doc.setFontSize(18);
//   doc.text('INVOICE', 105, 20, { align: 'center' });
  
//   doc.setFontSize(12);
//   doc.text(`Invoice Code: ${info.invoiceCode}`, 20, 40);
//   doc.text(`Invoice Date: ${info.invoiceDate}`, 20, 50);
//   doc.text(`PO Number: ${info.poNumber}`, 20, 60);
  
//   doc.text(`Sold To: ${info.name}`, 120, 40);
//   doc.text(`Address: ${info.address}`, 120, 50);
//   doc.text(`Order Number: ${info.orderNumber}`, 120, 60);
//   doc.text(`Order Date: ${info.orderDate}`, 120, 70);
  
//   // Generate table using autoTable
//   doc.autoTable({ 
//     html: '#invoiceTable', // আপনার table এর ID
//     startY: 80,
//     styles: {
//       fontSize: 10,
//       cellPadding: 3
//     },
//     headStyles: {
//       fillColor: [71, 85, 105], // slate-600
//       textColor: 255,
//       fontStyle: 'bold'
//     },
//     alternateRowStyles: {
//       fillColor: [248, 250, 252] // slate-50
//     }
//   });
  
//   doc.save(`invoice-${info.invoiceCode || Date.now()}.pdf`);
// }

// // Alternative: যদি শুধু table টাই চান
// function downloadPDFSimple() {
//   const doc = new jspdf.jsPDF();
//   doc.autoTable({ html: '#invoiceTable' }); // table id
//   doc.save('invoice.pdf');
// }


