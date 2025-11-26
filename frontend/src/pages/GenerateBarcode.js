
import React, {useEffect, useState} from 'react';
const API = 'http://localhost:4000';

export default function GenerateBarcode(){
    const [items,setItems] = useState([]);
    const [itemRef, setItemRef] = useState('');
    const [mfg, setMfg] = useState('');
    const [exp, setExp] = useState('');
    const [lot, setLot] = useState('');
    const [qty, setQty] = useState(1);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [loadingItems, setLoadingItems] = useState(true);

    useEffect(()=>{ 
        setLoadingItems(true);
        fetch(API + '/items')
            .then(r=>r.json())
            .then(data => {
                setItems(data);
                setLoadingItems(false);
            })
            .catch(err => {
                setMessage({type: 'error', text: 'Failed to load items: ' + err.message});
                setLoadingItems(false);
            });
    }, []);

    function generate(){
        if(!itemRef || !lot) {
            setMessage({type: 'error', text: 'Please select an item and enter a lot number'});
            return;
        }
        setLoading(true);
        setMessage(null);
        setResult(null);
        
        fetch(API + '/barcodes/generate', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({item_ref: itemRef, mfg_date: mfg, exp_date: exp, lot_number: lot, qty})
        })
        .then(r=>r.json())
        .then(data=> {
            setResult(data);
            setMessage({type: 'success', text: `Successfully generated ${data.records?.length || qty} barcode(s)!`});
            setLoading(false);
            // Clear form
            setItemRef('');
            setMfg('');
            setExp('');
            setLot('');
            setQty(1);
        })
        .catch(err => {
            setMessage({type: 'error', text: 'Failed to generate barcodes: ' + err.message});
            setLoading(false);
        });
    }

    const selectedItem = items.find(i => i.ref === itemRef);

    return (
        <div>
            <div className="card">
                <h3 style={{margin:'0 0 8px 0', fontSize:'24px', color:'#1f2937'}}>
                    ✨ Generate Barcode
                </h3>
                <p style={{margin:'0 0 20px 0', color:'#6b7280', fontSize:'14px'}}>
                    Create professional barcodes with tracking information
                </p>

                {message && (
                    <div className={message.type === 'success' ? 'success-msg' : 'error-msg'}>
                        {message.text}
                    </div>
                )}

                <div style={{
                    maxWidth:550, 
                    background:'#f9fafb', 
                    padding:24, 
                    borderRadius:8,
                    border:'1px solid #e5e7eb'
                }}>
                    <label>Select Item *</label>
                    <select 
                        value={itemRef} 
                        onChange={e=>setItemRef(e.target.value)}
                        disabled={loadingItems}
                    >
                        <option value=''>
                            {loadingItems ? 'Loading items...' : items.length === 0 ? 'No items available' : '-- Select an item --'}
                        </option>
                        {items.map(i=> (
                            <option key={i.id} value={i.ref}>
                                {i.ref} - {i.sku}
                            </option>
                        ))}
                    </select>

                    {selectedItem && (
                        <div style={{
                            background:'#dbeafe',
                            padding:12,
                            borderRadius:6,
                            marginTop:8,
                            fontSize:13
                        }}>
                            <strong>Selected:</strong> {selectedItem.sku}
                            {selectedItem.description && (
                                <div style={{color:'#1e40af', marginTop:4}}>
                                    {selectedItem.description}
                                </div>
                            )}
                        </div>
                    )}

                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:8}}>
                        <div>
                            <label>Manufacturing Date</label>
                            <input 
                                type="date" 
                                value={mfg} 
                                onChange={e=>setMfg(e.target.value)} 
                            />
                        </div>
                        <div>
                            <label>Expiry Date</label>
                            <input 
                                type="date" 
                                value={exp} 
                                onChange={e=>setExp(e.target.value)} 
                            />
                        </div>
                    </div>

                    <label>Lot Number *</label>
                    <input 
                        value={lot} 
                        onChange={e=>setLot(e.target.value)}
                        placeholder="Enter batch/lot number"
                    />

                    <label>Quantity</label>
                    <input 
                        type="number" 
                        min="1" 
                        max="100"
                        value={qty} 
                        onChange={e=>setQty(Math.max(1, parseInt(e.target.value) || 1))} 
                    />

                    <button 
                        onClick={generate} 
                        disabled={loading || loadingItems}
                        style={{marginTop:16, width:'100%', fontSize:16, padding:12}}
                    >
                        {loading ? (
                            <><span className="loading"></span> Generating...</>
                        ) : (
                            '🎯 Generate Barcode(s)'
                        )}
                    </button>
                </div>
            </div>

            {result && (
                <div className="card fade-in">
                    <h4 style={{margin:'0 0 16px 0', fontSize:'20px', color:'#10b981'}}>
                        ✅ Barcode(s) Generated Successfully!
                    </h4>
                    
                    <div style={{
                        background:'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color:'white',
                        padding:20,
                        borderRadius:8,
                        marginBottom:20
                    }}>
                        <div style={{fontSize:18, marginBottom:8}}>📄 PDF Ready</div>
                        <a 
                            href={'http://localhost:4000' + result.pdf_url} 
                            target="_blank" 
                            rel="noreferrer"
                            style={{
                                display:'inline-block',
                                background:'white',
                                color:'#10b981',
                                padding:'10px 20px',
                                borderRadius:6,
                                fontWeight:600,
                                textDecoration:'none'
                            }}
                        >
                            📥 Download PDF
                        </a>
                    </div>

                    <h5 style={{margin:'0 0 12px 0', color:'#1f2937'}}>
                        Generated Records ({result.records?.length || 0})
                    </h5>
                    <div style={{
                        background:'#f9fafb',
                        padding:16,
                        borderRadius:8,
                        border:'1px solid #e5e7eb',
                        overflowX:'auto'
                    }}>
                        {result.records?.map((rec, idx) => (
                            <div key={idx} style={{
                                background:'white',
                                padding:12,
                                borderRadius:6,
                                marginBottom:8,
                                border:'1px solid #e5e7eb'
                            }}>
                                <div style={{
                                    fontFamily:'monospace',
                                    fontSize:14,
                                    color:'#1f2937',
                                    fontWeight:600,
                                    marginBottom:6
                                }}>
                                    🏷️ {rec.barcode_string}
                                </div>
                                <div style={{fontSize:12, color:'#6b7280'}}>
                                    <span>SKU: {rec.sku}</span> • 
                                    <span> Lot: {rec.lot_number}</span>
                                    {rec.exp_date && <span> • EXP: {rec.exp_date}</span>}
                                    {rec.mfg_date && <span> • MFG: {rec.mfg_date}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
