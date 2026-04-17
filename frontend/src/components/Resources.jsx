import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadCloud, File, Download, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Resources({ roomId }) {
  const [resources, setResources] = useState([]);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchResources = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms/${roomId}/resources`);
      setResources(res.data);
    } catch (err) {
      console.error("Failed to fetch resources", err);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [roomId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!fileToUpload) return;
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", fileToUpload);

    try {
      await axios.post(`${API_URL}/rooms/${roomId}/resources`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setFileToUpload(null);
      fetchResources();
    } catch (err) {
      console.error("Failed to upload file", err);
      alert("Failed to upload file.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-full flex flex-col pt-4">
      <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 mb-8 hover:shadow-lg transition-all relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 scale-100 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <h3 className="text-xl font-bold text-gray-800 mb-5 relative z-10">Upload a Resource</h3>
        <form onSubmit={handleUpload} className="flex flex-col sm:flex-row items-stretch gap-4 relative z-10">
          <label className={`flex-1 w-full flex items-center justify-center p-5 border-2 border-dashed ${fileToUpload ? 'border-indigo-400 bg-indigo-50/30' : 'border-indigo-200'} rounded-xl hover:border-indigo-500 hover:bg-indigo-50/50 cursor-pointer text-gray-600 transition-all shadow-inner bg-white/60 backdrop-blur-sm group/label`}>
            <UploadCloud className={`w-8 h-8 mr-3 ${fileToUpload ? 'text-indigo-600' : 'text-indigo-300'} group-hover/label:scale-110 transition-transform`} />
            <span className="text-base font-semibold">
              {fileToUpload ? <span className="text-indigo-700">{fileToUpload.name}</span> : "Select or drop a file to upload..."}
            </span>
            <input 
              type="file" 
              className="hidden" 
              onChange={(e) => setFileToUpload(e.target.files[0])}
            />
          </label>
          <button
            type="submit"
            disabled={!fileToUpload || isUploading}
            className="w-full sm:w-auto px-8 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[180px] shadow-md transition-all active:scale-[0.98]"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" /> Uploading...
              </>
            ) : "Upload File"}
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        <h3 className="text-2xl font-extrabold text-gray-800 mb-6 px-2">Shared Resources</h3>
        {resources.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 border-2 border-dashed border-gray-200 rounded-2xl bg-white/50 text-center">
            <div className="bg-indigo-50 p-4 rounded-full mb-4">
               <File className="w-12 h-12 text-indigo-400" />
            </div>
            <h4 className="text-xl font-extrabold text-gray-800 mb-2">No files here yet.</h4>
            <p className="text-gray-500 max-w-sm">Upload notes, PDFs, or images to share with your study group.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-2">
            {resources.map(resource => (
              <div key={resource.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100 cursor-pointer transition-all duration-300 group">
                <div className="flex items-start mb-4">
                  <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 text-indigo-600 rounded-xl mr-4 shadow-inner group-hover:scale-105 transition-transform">
                    <File className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-gray-800 text-base leading-tight break-all line-clamp-2" title={resource.filename}>
                    {resource.filename}
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-gray-50 flex">
                  <a
                    href={resource.file_url.startsWith('http') ? resource.file_url : `${API_URL}${resource.file_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center px-4 py-2.5 bg-gray-50 group-hover:bg-indigo-50 text-gray-700 group-hover:text-indigo-700 text-sm font-bold rounded-lg transition-colors border border-transparent group-hover:border-indigo-100"
                  >
                    <Download className="w-4 h-4 mr-2" /> Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
