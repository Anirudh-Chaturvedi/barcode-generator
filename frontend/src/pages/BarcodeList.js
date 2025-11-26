
import React, {useEffect, useState} from 'react';
const API = 'http://localhost:4000';

export default function BarcodeList(){
    const [rows,setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(()=> fetchList(), []);

    function fetchList(){
        setLoading(true);
        fetch(API + '/barcodes')
            .then(r=>r.json())
            .then(data => {
                setRows(data);
                setLoading(false);
            })
            .catch(err => {
                setMessage({type: 'error', text: 'Failed to load barcodes: ' + err.message});
                setLoading(false);
            });
    }

    const filteredRows = rows.filter(r => 
        searchTerm === '' || 
        r.barcode_string?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.lot_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.item_ref?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="card">
                <h3 style={{margin:'0 0 8px 0', fontSize:'24px', color:'#1f2937'}}>
                    📊 Barcode Records
                </h3>
                <p style={{margin:'0 0 20px 0', color:'#6b7280', fontSize:'14px'}}>
                    View, search, and export all generated barcodes
                </p>

                {message && (
                    <div className={message.type === 'success' ? 'success-msg' : 'error-msg'}>
                        {message.text}
                    </div>
                )}

                <div style={{
                    display:'flex', 
                    gap:12, 
                    marginBottom:20, 
                    flexWrap:'wrap',
                    alignItems:'center',
                    justifyContent:'space-between'
                }}>
                    <div style={{flex:1, minWidth:250}}>
                        <input 
                            type="text"
                            placeholder="🔍 Search by barcode, SKU, lot number, or REF..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{margin:0}}
                        />
                    </div>
                    <div style={{display:'flex', gap:8}}>
                        <button 
                            onClick={fetchList} 
                            className="secondary"
                            disabled={loading}
                        >
                            {loading ? <><span className="loading"></span> Loading...</> : '🔄 Refresh'}
                        </button>
                        <a 
                            href={API + '/barcodes/export/csv'}
                            style={{
                                display:'inline-block',
                                padding:'10px 20px',
                                background:'#10b981',
                                color:'white',
                                borderRadius:6,
                                textDecoration:'none',
                                fontWeight:500,
                                fontSize:14,
                                boxShadow:'0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                                transition:'all 0.3s ease'
                            }}
                            onMouseOver={e => {
                                e.target.style.background = '#059669';
                                e.target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseOut={e => {
                                e.target.style.background = '#10b981';
                                e.target.style.transform = 'translateY(0)';
                            }}
                        >
                            📥 Export CSV
                        </a>
                    </div>
                </div>

                <div style={{
                    background:'#f9fafb',
                    padding:12,
                    borderRadius:6,
                    marginBottom:16,
                    display:'flex',
                    justifyContent:'space-between',
                    alignItems:'center'
                }}>
                    <div style={{color:'#6b7280', fontSize:14}}>
                        Showing <strong>{filteredRows.length}</strong> of <strong>{rows.length}</strong> records
                    </div>
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm('')}
                            className="secondary"
                            style={{padding:'6px 12px', fontSize:12}}
                        >
                            ✕ Clear Search
                        </button>
                    )}
                </div>

                {loading ? (
                    <div style={{textAlign:'center', padding:'60px', color:'#6b7280'}}>
                        <div className="loading" style={{width:40, height:40, borderWidth:4, margin:'0 auto 16px'}}></div>
                        <div>Loading barcode records...</div>
                    </div>
                ) : filteredRows.length === 0 ? (
                    <div style={{
                        textAlign:'center', 
                        padding:'60px', 
                        background:'#f9fafb', 
                        borderRadius:8,
                        color:'#6b7280'
                    }}>
                        <div style={{fontSize:'56px', marginBottom:16}}>
                            {searchTerm ? '🔍' : '📋'}
                        </div>
                        <p style={{margin:0, fontSize:16}}>
                            {searchTerm 
                                ? `No records found matching "${searchTerm}"` 
                                : 'No barcodes generated yet. Create your first barcode!'}
                        </p>
                    </div>
                ) : (
                    <div style={{overflowX:'auto'}}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>REF</th>
                                    <th>SKU</th>
                                    <th>Barcode</th>
                                    <th>Lot Number</th>
                                    <th>MFG Date</th>
                                    <th>EXP Date</th>
                                    <th>PDF</th>
                                    <th>Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRows.map(r=>(
                                    <tr key={r.id}>
                                        <td><strong>#{r.id}</strong></td>
                                        <td>
                                            <span style={{
                                                background:'#dbeafe',
                                                color:'#1e40af',
                                                padding:'4px 8px',
                                                borderRadius:4,
                                                fontWeight:600,
                                                fontSize:12
                                            }}>
                                                {r.item_ref}
                                            </span>
                                        </td>
                                        <td>{r.sku}</td>
                                        <td>
                                            <code style={{
                                                background:'#f3f4f6',
                                                padding:'4px 8px',
                                                borderRadius:4,
                                                fontSize:12,
                                                color:'#1f2937'
                                            }}>
                                                {r.barcode_string}
                                            </code>
                                        </td>
                                        <td>
                                            <span style={{
                                                background:'#fef3c7',
                                                color:'#92400e',
                                                padding:'4px 8px',
                                                borderRadius:4,
                                                fontSize:12
                                            }}>
                                                {r.lot_number}
                                            </span>
                                        </td>
                                        <td style={{fontSize:13, color:'#6b7280'}}>
                                            {r.mfg_date || '-'}
                                        </td>
                                        <td style={{fontSize:13, color:'#6b7280'}}>
                                            {r.exp_date || '-'}
                                        </td>
                                        <td>
                                            {r.pdf_path ? (
                                                <a 
                                                    href={'http://localhost:4000' + r.pdf_path} 
                                                    target="_blank" 
                                                    rel="noreferrer"
                                                    style={{
                                                        background:'#10b981',
                                                        color:'white',
                                                        padding:'6px 12px',
                                                        borderRadius:4,
                                                        fontSize:12,
                                                        fontWeight:600,
                                                        textDecoration:'none',
                                                        display:'inline-block'
                                                    }}
                                                >
                                                    📄 View
                                                </a>
                                            ) : (
                                                <span style={{color:'#9ca3af', fontSize:12}}>-</span>
                                            )}
                                        </td>
                                        <td style={{fontSize:12, color:'#6b7280'}}>
                                            {r.created_at ? new Date(r.created_at).toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
