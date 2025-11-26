
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bwipjs = require('bwip-js');
const PDFDocument = require('pdfkit');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/files', express.static(path.join(__dirname, 'generated_pdfs')));

const DB_PATH = path.join(__dirname, 'barcode.db');
const db = new sqlite3.Database(DB_PATH);

const GENERATED_DIR = path.join(__dirname, 'generated_pdfs');
if (!fs.existsSync(GENERATED_DIR)) {
    fs.mkdirSync(GENERATED_DIR, { recursive: true });
}

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ref TEXT UNIQUE,
        sku TEXT,
        description TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS barcodes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_ref TEXT,
        sku TEXT,
        barcode_string TEXT,
        lot_number TEXT,
        exp_date TEXT,
        mfg_date TEXT,
        usn TEXT,
        pdf_path TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);
});

function genUSN() {
    return Math.random().toString(36).slice(-4).toUpperCase();
}

function formatEXP(dateStr) {
    if(!dateStr) return '';
    const d = new Date(dateStr);
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const yy = String(d.getFullYear()).slice(-2);
    return mm + yy;
}

app.get('/items', (req,res) => {
    db.all("SELECT * FROM items ORDER BY id DESC", [], (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

app.post('/items', (req,res) => {
    const { ref, sku, description } = req.body;
    if(!ref || !sku) return res.status(400).json({error: 'ref and sku required'});
    const stmt = db.prepare("INSERT INTO items(ref,sku,description) VALUES(?,?,?)");
    stmt.run(ref, sku, description || '', function(err){
        if(err) return res.status(500).json({error: err.message});
        db.get("SELECT * FROM items WHERE id = ?", [this.lastID], (err,row)=> {
            if(err) return res.status(500).json({error: err.message});
            res.json(row);
        });
    });
});

app.put('/items/:id', (req,res) => {
    const id = req.params.id;
    const { ref, sku, description } = req.body;
    db.run("UPDATE items SET ref=?, sku=?, description=? WHERE id=?", [ref, sku, description||'', id], function(err){
        if(err) return res.status(500).json({error: err.message});
        db.get("SELECT * FROM items WHERE id=?", [id], (err,row)=>{
            if(err) return res.status(500).json({error: err.message});
            res.json(row);
        });
    });
});

app.delete('/items/:id', (req,res) => {
    const id = req.params.id;
    db.run("DELETE FROM items WHERE id=?", [id], function(err){
        if(err) return res.status(500).json({error: err.message});
        res.json({deleted: true});
    });
});

app.post('/barcodes/generate', async (req,res) => {
    try {
        const { item_ref, mfg_date, exp_date, lot_number, qty } = req.body;
        if(!item_ref || !lot_number) return res.status(400).json({error:'item_ref and lot_number required'});
        const quantity = Math.max(1, parseInt(qty) || 1);
        db.get("SELECT * FROM items WHERE ref = ?", [item_ref], async (err,item)=>{
            if(err) return res.status(500).json({error: err.message});
            if(!item) return res.status(404).json({error: 'Item not found'});
            const records = [];
            const pdfName = `barcodes_${item_ref}_${Date.now()}.pdf`;
            const pdfPath = path.join(__dirname, 'generated_pdfs', pdfName);
            const doc = new PDFDocument({autoFirstPage:false});
            const stream = fs.createWriteStream(pdfPath);
            doc.pipe(stream);

            for(let i=0;i<quantity;i++){
                const usn = genUSN();
                const exp = formatEXP(exp_date);
                const barcode_string = `${item_ref}-${lot_number}-${exp}-${usn}`;
                const png = await bwipjs.toBuffer({
                    bcid:        'code128',       
                    text:        barcode_string,   
                    scale:       3,               
                    height:      10,              
                    includetext: true,            
                    textxalign:  'center',        
                });
                doc.addPage({size:[288,144]});
                const imgX = 20;
                const imgY = 20;
                doc.image(png, imgX, imgY, {fit:[248,80]});
                doc.fontSize(10).text(barcode_string, imgX, imgY + 85);
                await new Promise((resolve, reject) => {
                    db.run(`INSERT INTO barcodes(item_ref, sku, barcode_string, lot_number, exp_date, mfg_date, usn, pdf_path) VALUES(?,?,?,?,?,?,?,?)`,
                    [item_ref, item.sku, barcode_string, lot_number, exp_date || '', mfg_date || '', usn, `/files/${pdfName}`],
                    function(err){
                        if(err) return reject(err);
                        records.push({id: this.lastID, item_ref, sku: item.sku, barcode_string, lot_number, exp_date, mfg_date, usn, pdf_url: `/files/${pdfName}`});
                        resolve();
                    });
                });
            }

            doc.end();
            stream.on('finish', ()=> {
                res.json({pdf_url: `/files/${pdfName}`, records});
            });
            stream.on('error', (e)=> {
                console.error('Stream error', e);
            });
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({error: e.message});
    }
});

app.get('/barcodes', (req,res) => {
    const { ref, lot, from, to } = req.query;
    let where = [];
    let params = [];
    if(ref){ where.push("item_ref = ?"); params.push(ref); }
    if(lot){ where.push("lot_number = ?"); params.push(lot); }
    if(from){ where.push("date(created_at) >= date(?)"); params.push(from); }
    if(to){ where.push("date(created_at) <= date(?)"); params.push(to); }
    const sql = "SELECT * FROM barcodes" + (where.length?(" WHERE " + where.join(" AND ")):"") + " ORDER BY id DESC";
    db.all(sql, params, (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

app.get('/barcodes/export/csv', (req,res) => {
    db.all("SELECT * FROM barcodes ORDER BY id DESC", [], (err, rows) => {
        if(err) return res.status(500).json({error: err.message});
        if(!rows || rows.length === 0){
            res.setHeader('Content-disposition', 'attachment; filename=barcodes.csv');
            res.setHeader('Content-Type', 'text/csv');
            return res.send('');
        }
        const header = Object.keys(rows[0]).join(',') + '\n';
        const lines = rows.map(r => {
            return Object.values(r).map(v => {
                const s = String(v === null || v === undefined ? '' : v);
                return '"' + s.replace(/"/g, '""') + '"';
            }).join(',');
        }).join('\n');
        res.setHeader('Content-disposition', 'attachment; filename=barcodes.csv');
        res.setHeader('Content-Type', 'text/csv');
        res.send(header + lines);
    });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Backend listening on', PORT));
