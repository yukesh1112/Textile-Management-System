const { sequelize, Product, Category, Supplier, Customer, User } = require('../models');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        await sequelize.sync({ force: true });

        // ── Categories ────────────────────────────────────────────
        const cat1 = await Category.create({ name: 'Fabric' });
        const cat2 = await Category.create({ name: 'Garment' });
        const cat3 = await Category.create({ name: 'Towel' });
        const cat4 = await Category.create({ name: 'Saree' });
        const cat5 = await Category.create({ name: 'Bedding' });

        // ── Products ──────────────────────────────────────────────
        // All images are specific, verified Unsplash photo IDs for clothing/textile

        await Product.create({
            name: 'Premium Cotton Fabric',
            sku: 'FAB-001', categoryId: cat1.id,
            description: '100% Organic Cotton, breathable and soft. Perfect for summer wear and stitching.',
            costPrice: 200, sellingPrice: 350,
            stockQuantity: 500, lowStockThreshold: 50,
            // Cotton fabric rolls on table
            imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Classic Denim Jeans',
            sku: 'GM-001', categoryId: cat2.id,
            description: 'Durable blue denim, straight fit. A timeless wardrobe essential for men and women.',
            costPrice: 800, sellingPrice: 1800,
            stockQuantity: 100, lowStockThreshold: 10,
            // Folded denim jeans on shelf
            imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Luxury Bath Towel',
            sku: 'TW-001', categoryId: cat3.id,
            description: 'Ultra-absorbent, plush white bath towel. Hotel quality softness.',
            costPrice: 150, sellingPrice: 450,
            stockQuantity: 200, lowStockThreshold: 20,
            // Neatly folded white towels
            imageUrl: 'https://images.unsplash.com/photo-1583795128727-6ec3642408f8?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Pure Silk Saree',
            sku: 'SR-001', categoryId: cat4.id,
            description: 'Elegant traditional pure silk saree with gold zari border. Perfect for festive occasions.',
            costPrice: 3000, sellingPrice: 5500,
            stockQuantity: 20, lowStockThreshold: 5,
            // Woman wearing silk saree
            imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Linen Formal Shirt',
            sku: 'GM-003', categoryId: cat2.id,
            description: 'Cool and crisp linen shirt. Ideal for formal meetings or smart-casual looks.',
            costPrice: 700, sellingPrice: 1400,
            stockQuantity: 45, lowStockThreshold: 5,
            // Linen shirt hanging
            imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Hand-Block Print Fabric',
            sku: 'FAB-002', categoryId: cat1.id,
            description: 'Traditional Rajasthani hand-block printed cotton fabric. Vibrant colors, 2.5 metre piece.',
            costPrice: 300, sellingPrice: 650,
            stockQuantity: 300, lowStockThreshold: 30,
            // Colourful printed fabric
            imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Woolen Winter Shawl',
            sku: 'GM-004', categoryId: cat2.id,
            description: 'Soft and warm woolen shawl with traditional patterns. Perfect for winters.',
            costPrice: 600, sellingPrice: 1200,
            stockQuantity: 60, lowStockThreshold: 10,
            // Woolen shawl/scarf
            imageUrl: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Cotton Bed Sheet Set',
            sku: 'BD-001', categoryId: cat5.id,
            description: 'Queen size 100% cotton bed sheet with 2 matching pillow covers. 400 thread count.',
            costPrice: 500, sellingPrice: 1100,
            stockQuantity: 80, lowStockThreshold: 10,
            // Neatly made bed with white bedsheet
            imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Face Towel Set (6 pcs)',
            sku: 'TW-002', categoryId: cat3.id,
            description: 'Soft microfiber face towels. Quick-dry, anti-bacterial. Pack of 6 assorted colours.',
            costPrice: 100, sellingPrice: 280,
            stockQuantity: 150, lowStockThreshold: 20,
            // Colourful folded towels stack
            imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Banarasi Silk Saree',
            sku: 'SR-002', categoryId: cat4.id,
            description: 'Handwoven Banarasi silk saree with intricate gold zari motifs. A bridal classic.',
            costPrice: 4500, sellingPrice: 8500,
            stockQuantity: 15, lowStockThreshold: 3,
            // Banarasi saree closeup
            imageUrl: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Denim Jacket',
            sku: 'GM-005', categoryId: cat2.id,
            description: 'Classic blue denim jacket with stonewashed finish. Unisex style, multiple sizes.',
            costPrice: 950, sellingPrice: 2200,
            stockQuantity: 35, lowStockThreshold: 5,
            // Denim jacket flat lay
            imageUrl: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=600&h=400&fit=crop&auto=format&q=80'
        });

        await Product.create({
            name: 'Organza Fabric Roll',
            sku: 'FAB-003', categoryId: cat1.id,
            description: 'Lightweight sheer organza fabric with subtle shimmer. Ideal for evening wear and dupattas.',
            costPrice: 250, sellingPrice: 550,
            stockQuantity: 400, lowStockThreshold: 40,
            // Sheer fabric rolls
            imageUrl: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=600&h=400&fit=crop&auto=format&q=80'
        });

        // ── Suppliers ─────────────────────────────────────────────
        const sup1 = await Supplier.create({ name: 'ABC Textiles Pvt Ltd', contact: '9876543210', email: 'abc@textiles.com', address: 'Ring Road, Surat, Gujarat - 395002' });
        const sup2 = await Supplier.create({ name: 'XYZ Garments Co.', contact: '9123456780', email: 'xyz@garments.com', address: 'Dharavi, Mumbai, Maharashtra - 400017' });
        const sup3 = await Supplier.create({ name: 'Rajasthan Fabrics', contact: '9000012345', email: 'raj@fabrics.com', address: 'Johari Bazaar, Jaipur, Rajasthan - 302003' });

        // ── Purchases ─────────────────────────────────────────────
        const purchase1 = await sequelize.models.Purchase.create({ supplierId: sup1.id, totalAmount: 7000, status: 'completed' });
        await sequelize.models.PurchaseItem.create({ purchaseId: purchase1.id, productId: 1, quantity: 20, costPrice: 200 });
        await sequelize.models.PurchaseItem.create({ purchaseId: purchase1.id, productId: 6, quantity: 10, costPrice: 300 });

        const purchase2 = await sequelize.models.Purchase.create({ supplierId: sup2.id, totalAmount: 9500, status: 'pending' });
        await sequelize.models.PurchaseItem.create({ purchaseId: purchase2.id, productId: 2, quantity: 5, costPrice: 800 });
        await sequelize.models.PurchaseItem.create({ purchaseId: purchase2.id, productId: 5, quantity: 5, costPrice: 700 });

        const purchase3 = await sequelize.models.Purchase.create({ supplierId: sup3.id, totalAmount: 6000, status: 'completed' });
        await sequelize.models.PurchaseItem.create({ purchaseId: purchase3.id, productId: 4, quantity: 2, costPrice: 3000 });

        // ── Customers ─────────────────────────────────────────────
        await Customer.create({ name: 'Walk-in Customer', contact: '', email: '' });
        await Customer.create({ name: 'Priya Sharma', contact: '9876500001', email: 'priya@example.com', address: 'New Delhi' });
        await Customer.create({ name: 'Rahul Mehta', contact: '9876500002', email: 'rahul@example.com', address: 'Bangalore' });
        await Customer.create({ name: 'Anita Patel', contact: '9876500003', email: 'anita@example.com', address: 'Ahmedabad' });

        // ── Admin User ────────────────────────────────────────────
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({ name: 'Admin', email: 'admin@textile.com', password: hashedPassword, role: 'admin' });

        console.log('✅ Database seeded successfully with clothing images!');
        process.exit();
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
