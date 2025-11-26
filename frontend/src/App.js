
import React from 'react';
import ItemMaster from './pages/ItemMaster';
import GenerateBarcode from './pages/GenerateBarcode';
import BarcodeList from './pages/BarcodeList';

export default function App(){
    const [page, setPage] = React.useState('home');
    
    return (
        <div style={{minHeight:'100vh', padding:'20px'}}>
            <div style={{maxWidth:'1200px', margin:'0 auto'}}>
                {/* Header */}
                <div style={{
                    background: 'rgba(255,255,255,0.95)',
                    padding: '24px 32px',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    marginBottom: '24px',
                    backdropFilter: 'blur(10px)'
                }}>
                    <h1 style={{
                        margin: '0 0 8px 0',
                        fontSize: '32px',
                        fontWeight: '700',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        📦 Barcode Management System
                    </h1>
                    <p style={{margin: 0, color: '#6b7280', fontSize: '14px'}}>
                        Professional barcode generation and inventory tracking
                    </p>
                </div>

                {/* Navigation */}
                <nav style={{
                    background: 'rgba(255,255,255,0.95)',
                    padding: '16px 24px',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    marginBottom: '24px',
                    display: 'flex',
                    gap: '12px',
                    flexWrap: 'wrap'
                }}>
                    <button 
                        onClick={()=>setPage('items')}
                        style={{
                            background: page === 'items' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#fff',
                            color: page === 'items' ? '#fff' : '#667eea',
                            border: page === 'items' ? 'none' : '2px solid #667eea',
                            fontWeight: '600'
                        }}
                    >
                        📋 Item Master
                    </button>
                    <button 
                        onClick={()=>setPage('generate')}
                        style={{
                            background: page === 'generate' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#fff',
                            color: page === 'generate' ? '#fff' : '#667eea',
                            border: page === 'generate' ? 'none' : '2px solid #667eea',
                            fontWeight: '600'
                        }}
                    >
                        ✨ Generate Barcode
                    </button>
                    <button 
                        onClick={()=>setPage('list')}
                        style={{
                            background: page === 'list' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#fff',
                            color: page === 'list' ? '#fff' : '#667eea',
                            border: page === 'list' ? 'none' : '2px solid #667eea',
                            fontWeight: '600'
                        }}
                    >
                        📊 Barcode List
                    </button>
                </nav>

                {/* Content Area */}
                <div className="fade-in">
                    {page==='items' && <ItemMaster />}
                    {page==='generate' && <GenerateBarcode />}
                    {page==='list' && <BarcodeList />}
                    {page==='home' && (
                        <div style={{
                            background: 'rgba(255,255,255,0.95)',
                            padding: '48px',
                            borderRadius: '12px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            textAlign: 'center'
                        }}>
                            <h2 style={{fontSize: '24px', color: '#1f2937', marginBottom: '16px'}}>
                                Welcome to Barcode Management System
                            </h2>
                            <p style={{color: '#6b7280', fontSize: '16px', lineHeight: '1.6', maxWidth: '600px', margin: '0 auto 24px'}}>
                                Efficiently manage your inventory items, generate professional barcodes with tracking data, 
                                and maintain comprehensive records of all barcode operations.
                            </p>
                            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '32px'}}>
                                <div style={{padding: '20px', background: '#f9fafb', borderRadius: '8px', border: '2px solid #e5e7eb'}}>
                                    <div style={{fontSize: '32px', marginBottom: '8px'}}>📋</div>
                                    <h3 style={{margin: '0 0 8px 0', color: '#1f2937'}}>Item Master</h3>
                                    <p style={{margin: 0, color: '#6b7280', fontSize: '14px'}}>Add and manage product items with REF codes</p>
                                </div>
                                <div style={{padding: '20px', background: '#f9fafb', borderRadius: '8px', border: '2px solid #e5e7eb'}}>
                                    <div style={{fontSize: '32px', marginBottom: '8px'}}>✨</div>
                                    <h3 style={{margin: '0 0 8px 0', color: '#1f2937'}}>Generate Barcodes</h3>
                                    <p style={{margin: 0, color: '#6b7280', fontSize: '14px'}}>Create barcodes with batch tracking information</p>
                                </div>
                                <div style={{padding: '20px', background: '#f9fafb', borderRadius: '8px', border: '2px solid #e5e7eb'}}>
                                    <div style={{fontSize: '32px', marginBottom: '8px'}}>📊</div>
                                    <h3 style={{margin: '0 0 8px 0', color: '#1f2937'}}>View Records</h3>
                                    <p style={{margin: 0, color: '#6b7280', fontSize: '14px'}}>Browse and export barcode history</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
