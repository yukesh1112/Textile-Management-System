import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const OrderSuccess = () => {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('orderId');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (orderId) {
            axios.get(`http://localhost:5000/api/sales/${orderId}`)
                .then(res => {
                    setOrder(res.data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [orderId]);

    // Helper to load image for PDF
    const getBase64ImageFromURL = (url) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.setAttribute("crossOrigin", "anonymous");
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
                const dataURL = canvas.toDataURL("image/png");
                resolve(dataURL);
            };
            img.onerror = error => reject(error);
            img.src = url;
        });
    };

    const downloadInvoice = async () => {
        if (!order) return;
        const doc = new jsPDF();

        // Add Logo
        try {
            const logoUrl = '/logo.png';
            const logoData = await getBase64ImageFromURL(logoUrl);
            doc.addImage(logoData, 'PNG', 14, 10, 30, 30);
        } catch (err) {
            console.error("Error loading logo for PDF", err);
        }

        doc.setFontSize(20);
        doc.text("Textile Management System", 50, 25);

        doc.setFontSize(14);
        doc.text("Order Receipt", 50, 35);
        doc.setFontSize(10);
        doc.text(`Order ID: ${order.id}`, 14, 50);
        doc.text(`Date: ${new Date(order.date).toLocaleString()}`, 14, 56);

        const tableColumn = ["Item", "Quantity", "Price", "Total"];
        const tableRows = [];

        order.SaleItems.forEach(item => {
            const itemData = [
                item.Product?.name || "Unknown Product",
                item.quantity,
                `Rs. ${item.salePrice}`,
                `Rs. ${(item.salePrice * item.quantity).toFixed(2)}`
            ];
            tableRows.push(itemData);
        });

        autoTable(doc, {
            startY: 65,
            head: [tableColumn],
            body: tableRows,
        });

        const finalY = doc.lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Grand Total: Rs. ${order.totalAmount}`, 140, finalY);

        doc.save(`order_${order.id}.pdf`);
    };

    if (loading) return <div className="text-center mt-10">Loading Order Details...</div>;
    if (!order) return <div className="text-center mt-10 text-red-500">Order not found.</div>;

    return (
        <div className="max-w-3xl mx-auto mt-10 p-8 bg-white shadow-lg rounded-lg text-center">
            <div className="mb-6">
                <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Order Confirmed!</h1>
                <p className="text-gray-600">Thank you for your purchase. Your order has been placed successfully.</p>
                <p className="text-sm text-gray-500 mt-2">Order ID: <span className="font-mono font-bold">#{order.id}</span></p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg text-left mb-6">
                <h2 className="text-lg font-bold mb-4 border-b pb-2">Order Summary</h2>
                {order.SaleItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2 border-b last:border-0">
                        <div>
                            <span className="font-semibold">{item.Product?.name || "Product"}</span>
                            <span className="text-sm text-gray-500 ml-2">x {item.quantity}</span>
                        </div>
                        <span>₹{(item.salePrice * item.quantity).toFixed(2)}</span>
                    </div>
                ))}
                <div className="flex justify-between mt-4 pt-2 border-t font-bold text-lg">
                    <span>Total Amount</span>
                    <span>₹{order.totalAmount}</span>
                </div>
            </div>

            <div className="flex justify-center gap-4">
                <Link to="/" className="px-6 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition">
                    Continue Shopping
                </Link>
                <button
                    onClick={downloadInvoice}
                    className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Download Invoice
                </button>
            </div>
        </div>
    );
};

export default OrderSuccess;
