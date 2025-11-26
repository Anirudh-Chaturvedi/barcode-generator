
import React, {useEffect, useState} from 'react';
const API = 'http://localhost:4000';

export default function ItemMaster(){
    const [items,setItems] = useState([]);
    const [ref, setRef] = useState('');
    const [sku, setSku] = useState('');
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [fetchingItems, setFetchingItems] = useState(true);

    useEffect(()=> fetchItems(), []);

    function fetchItems(){
        setFetchingItems(true);
        fetch(API + '/items')
            .then(r=>r.json())
            .then(data => {
                setItems(data);
                setFetchingItems(false);
            })
            .catch(err => {
                setMessage({type: 'error', text: 'Failed to load items: ' + err.message});
                setFetchingItems(false);
            });
    }

    function addItem(){
        if(!ref||!sku) {
            setMessage({type: 'error', text: 'REF and SKU are required fields'});
            return;
        }
        setLoading(true);
        setMessage(null);
        fetch(API + '/items', {
            method:'POST', 
            headers:{'Content-Type':'application/json'}, 
            body:JSON.stringify({ref,sku,description:desc})
        })
        .then(r=>r.json())
        .then(()=>{ 
            setRef(''); 
            setSku(''); 
            setDesc(''); 
            setMessage({type: 'success', text: 'Item added successfully!'});
            fetchItems();
            setLoading(false);
            setTimeout(() => setMessage(null), 3000);
        })
        .catch(err => {
            setMessage({type: 'error', text: 'Failed to add item: ' + err.message});
            setLoading(false);
        });
    }

    function del(id, itemName){
        if(!window.confirm(`Are you sure you want to delete "${itemName}"?`)) return;
        fetch(API + '/items/'+id, {method:'DELETE'})
            .then(()=>{
                setMessage({type: 'success', text: 'Item deleted successfully'});
                fetchItems();
                setTimeout(() => setMessage(null), 3000);
            })
            .catch(err => {
                setMessage({type: 'error', text: 'Failed to delete: ' + err.message});
            });
    }

    return (
        <div>
            <div className="card">
                <h3 style={{margin:'0 0 8px 0', fontSize:'24px', color:'#1f2937'}}>
                    📋 Item Master
                </h3>
                <p style={{margin:'0 0 20px 0', color:'#6b7280', fontSize:'14px'}}>
                    Add and manage inventory items with reference codes
                </p>

                {message && (
                    <div className={message.type === 'success' ? 'success-msg' : 'error-msg'}>
                        {message.text}
                    </div>
                )}

                <div style={{
                    maxWidth:500, 
                    background:'#f9fafb', 
                    padding:20, 
                    borderRadius:8,
                    border:'1px solid #e5e7eb'
                }}>
                    <label>REF (3-digit code) *</label>
                    <input 
                        value={ref} 
                        onChange={e=>setRef(e.target.value)} 
                        placeholder="e.g. 123" 
                        maxLength={3}
                    />
                    
                    <label>SKU / Item Name *</label>
                    <input 
                        value={sku} 
                        onChange={e=>setSku(e.target.value)}
                        placeholder="Enter product name or SKU"
                    />
                    
                    <label>Description (optional)</label>
                    <input 
                        value={desc} 
                        onChange={e=>setDesc(e.target.value)}
                        placeholder="Additional details about the item"
                    />
                    
                    <button 
                        onClick={addItem} 
                        disabled={loading}
                        style={{marginTop:12, width:'100%'}}
                    >
                        {loading ? <><span className="loading"></span> Adding...</> : '➕ Add Item'}
                    </button>
                </div>
            </div>

            <div className="card">
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
                    <h4 style={{margin:0, fontSize:'18px', color:'#1f2937'}}>
                        All Items ({items.length})
                    </h4>
                    <button 
                        onClick={fetchItems} 
                        className="secondary"
                        disabled={fetchingItems}
                    >
                        {fetchingItems ? <><span className="loading"></span> Loading...</> : '🔄 Refresh'}
                    </button>
                </div>

                {fetchingItems ? (
                    <div style={{textAlign:'center', padding:'40px', color:'#6b7280'}}>
                        <div className="loading" style={{width:32, height:32, borderWidth:3, margin:'0 auto 12px'}}></div>
                        Loading items...
                    </div>
                ) : items.length === 0 ? (
                    <div style={{
                        textAlign:'center', 
                        padding:'40px', 
                        background:'#f9fafb', 
                        borderRadius:8,
                        color:'#6b7280'
                    }}>
                        <div style={{fontSize:'48px', marginBottom:12}}>📦</div>
                        <p style={{margin:0}}>No items yet. Add your first item above!</p>
                    </div>
                ) : (
                    <div style={{overflowX:'auto'}}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>REF</th>
                                    <th>SKU</th>
                                    <th>Description</th>
                                    <th>Created</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(it=>(
                                    <tr key={it.id}>
                                        <td><strong>#{it.id}</strong></td>
                                        <td><span style={{
                                            background:'#dbeafe',
                                            color:'#1e40af',
                                            padding:'4px 8px',
                                            borderRadius:4,
                                            fontWeight:600,
                                            fontSize:12
                                        }}>{it.ref}</span></td>
                                        <td>{it.sku}</td>
                                        <td style={{color:'#6b7280'}}>{it.description || '-'}</td>
                                        <td style={{fontSize:12, color:'#6b7280'}}>
                                            {it.created_at ? new Date(it.created_at).toLocaleString() : '-'}
                                        </td>
                                        <td>
                                            <button 
                                                onClick={()=>del(it.id, it.sku)} 
                                                className="danger"
                                                style={{padding:'6px 12px', fontSize:12}}
                                            >
                                                🗑️ Delete
                                            </button>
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
