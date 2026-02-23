import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../../store/authStore';
import { Upload, FileSpreadsheet, Check, AlertCircle } from 'lucide-react';

export default function BulkUpload() {
  const navigate = useNavigate();
  const { apiCall } = useApi();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && (selected.name.endsWith('.csv') || selected.name.endsWith('.xlsx'))) {
      setFile(selected);
      setResult(null);
    } else {
      alert('Please select a CSV or Excel file');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/upload/bulk`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('auth-storage'))?.state?.token}` },
        body: formData
      });
      const data = await response.json();
      if (response.ok) {
        setResult({ success: true, ...data });
      } else {
        setResult({ success: false, error: data.error });
      }
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csv = 'title,description,category,condition,quantity,price_per_unit,location\n' +
      'iPhone 14 Cases,Lot of 50 new iPhone 14 cases,Electronics,new,50,15.99,Los Angeles CA\n' +
      'Nike Shoes,Assorted Nike running shoes size 9-11,Fashion,good,25,45.00,New York NY';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_template.csv';
    a.click();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Bulk Upload Products</h1>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <h3 className="font-medium text-blue-900 mb-2 flex items-center">
          <FileSpreadsheet className="w-5 h-5 mr-2" /> CSV Format
        </h3>
        <p className="text-sm text-blue-800 mb-2">Required columns: title, description, category, condition, quantity, price_per_unit, location</p>
        <p className="text-sm text-blue-700">Conditions: new, like_new, good, fair, salvage</p>
        <button onClick={downloadTemplate} className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium">
          Download template CSV
        </button>
      </div>

      <form onSubmit={handleUpload} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary-500 transition-colors">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Drag and drop your CSV or Excel file here</p>
          <p className="text-sm text-gray-500 mb-4">or</p>
          <label className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer">
            <span>Browse Files</span>
            <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleFileChange} />
          </label>
          {file && <p className="mt-4 text-sm text-gray-600">Selected: {file.name}</p>}
        </div>

        {result && (
          <div className={`mt-6 p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              {result.success ? <Check className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
              <span className={`font-medium ${result.success ? 'text-green-900' : 'text-red-900'}`}>
                {result.success ? 'Upload Successful' : 'Upload Failed'}
              </span>
            </div>
            {result.success ? (
              <p className="text-green-800">Successfully imported {result.imported} products</p>
            ) : (
              <p className="text-red-800">{result.error}</p>
            )}
          </div>
        )}

        <div className="flex gap-4 mt-6">
          <button type="button" onClick={() => navigate('/seller/products')} className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={!file || uploading} className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
            {uploading ? 'Uploading...' : 'Upload Products'}
          </button>
        </div>
      </form>
    </div>
  );
}
