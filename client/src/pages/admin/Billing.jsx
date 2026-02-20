import React, { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Billing = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [customerId, setCustomerId] = useState(1); // Default Customer
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        axios.get('http://localhost:5000/api/products').then(res => setProducts(res.data));
    }, []);

    const addToBill = (product) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const removeFromBill = (id) => setCart(cart.filter(item => item.id !== id));

    const subTotal = cart.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);
    const gstRate = 0.18;
    const gstAmount = subTotal * gstRate;
    const grandTotal = subTotal + gstAmount;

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

    const generatePDF = async (billId) => {
        const doc = new jsPDF();

        // Add Logo
        try {
            const logoUrl = '/logo.png'; // Path relative to public folder
            const logoData = await getBase64ImageFromURL(logoUrl);
            doc.addImage(logoData, 'PNG', 14, 10, 30, 30); // x, y, width, height
        } catch (err) {
            console.error("Error loading logo for PDF", err);
        }

        doc.setFontSize(20);
        doc.text("Textile Management System", 50, 25);

        doc.setFontSize(14);
        doc.text("Invoice / Bill", 50, 35);
        doc.setFontSize(10);
        doc.text(`Bill ID: ${billId}`, 14, 50);
        doc.text(`Date: ${new Date().toLocaleString()}`, 14, 56);

        const tableColumn = ["Item", "Quantity", "Price", "Total"];
        const tableRows = [];

        cart.forEach(item => {
            const itemData = [
                item.name,
                item.quantity,
                `Rs. ${item.sellingPrice}`,
                `Rs. ${(item.sellingPrice * item.quantity).toFixed(2)}`
            ];
            tableRows.push(itemData);
        });

        // Use autoTable imported function
        autoTable(doc, {
            startY: 65,
            head: [tableColumn],
            body: tableRows,
        });

        const finalY = doc.lastAutoTable.finalY + 10;

        doc.text(`Subtotal: Rs. ${subTotal.toFixed(2)}`, 140, finalY);
        doc.text(`GST (18%): Rs. ${gstAmount.toFixed(2)}`, 140, finalY + 6);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Grand Total: Rs. ${grandTotal.toFixed(2)}`, 140, finalY + 14);

        doc.save(`invoice_${billId}.pdf`);
    };

    const handlePrintBill = async () => {
        try {
            const saleData = {
                customerId,
                totalAmount: grandTotal,
                status: 'completed',
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity,
                    salePrice: item.sellingPrice
                }))
            };
            const res = await axios.post('http://localhost:5000/api/sales', saleData);
            alert('Bill generated successfully! ID: ' + res.data.id);

            await generatePDF(res.data.id);
            setCart([]);
        } catch (error) {
            alert('Billing failed: ' + error.message);
        }
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku?.includes(searchTerm));

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Left: Product Selection */}
            <div className="w-2/3 p-6 overflow-y-auto bg-gray-50">
                <h1 className="text-2xl font-bold mb-4">Billing / POS</h1>
                <input
                    className="w-full p-2 border rounded mb-4"
                    placeholder="Search Products by Name or SKU..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
                <div className="grid grid-cols-3 gap-4">
                    {filteredProducts.map(p => (
                        <div key={p.id}
                            onClick={() => addToBill(p)}
                            className="bg-white p-4 rounded shadow cursor-pointer hover:bg-blue-50 transition border"
                        >
                            <h3 className="font-bold">{p.name}</h3>
                            <p className="text-sm text-gray-500">{p.sku}</p>
                            <p className="text-blue-600 font-semibold">₹{p.sellingPrice}</p>
                            <p className={`text-xs ${p.stockQuantity === 0 ? 'text-red-500' : 'text-green-500'}`}>Stock: {p.stockQuantity}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Bill Summary */}
            <div className="w-1/3 bg-white border-l p-6 flex flex-col">
                <h2 className="text-xl font-bold mb-4">Current Bill</h2>
                <div className="flex-grow overflow-y-auto mb-4">
                    {cart.map(item => (
                        <div key={item.id} className="flex justify-between items-center mb-2 border-b pb-2">
                            <div>
                                <h4 className="font-semibold">{item.name}</h4>
                                <p className="text-sm text-gray-500">₹{item.sellingPrice} x {item.quantity}</p>
                            </div>
                            <div className="flex items-center">
                                <span className="font-bold mr-4">₹{(item.sellingPrice * item.quantity).toFixed(2)}</span>
                                <button onClick={() => removeFromBill(item.id)} className="text-red-500">x</button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="border-t pt-4">
                    <div className="flex justify-between text-lg mb-2">
                        <span>Subtotal:</span>
                        <span>₹{subTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg mb-2 text-gray-600">
                        <span>GST (18%):</span>
                        <span>₹{gstAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold mb-4 text-indigo-700">
                        <span>Total:</span>
                        <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                    <button
                        onClick={handlePrintBill}
                        className="w-full bg-indigo-600 text-white py-3 rounded text-lg font-bold hover:bg-indigo-700"
                        disabled={cart.length === 0}
                    >
                        Generate Invoice & Save
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Billing;
