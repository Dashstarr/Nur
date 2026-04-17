import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, FileText, MessageSquare, Video, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import DiscussionBoard from '../components/DiscussionBoard';
import Resources from '../components/Resources';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Room({ currentUser }) {
  const { joinCode } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('discussion');
  const [members, setMembers] = useState([]);
  const [roomDetails, setRoomDetails] = useState(null);

  useEffect(() => {
    // 1. Fetch Room Details
    // 2. Fetch Members
    // This is temporary mock till we implement the GET room endpoint fully
    const fetchRoom = async () => {
      try {
        const resJoin = await axios.post(`${API_URL}/rooms/join/`, {
          join_code: joinCode,
          user_id: currentUser.id
        });
        setRoomDetails(resJoin.data);
        
        const mRes = await axios.get(`${API_URL}/rooms/${resJoin.data.id}/members`);
        setMembers(mRes.data);
      } catch (err) {
        console.error("Failed to load room", err);
        navigate('/');
      }
    };
    
    fetchRoom();
  }, [joinCode, currentUser, navigate]);

  if (!roomDetails) {
    return <div className="text-gray-500 text-center py-10">Loading room...</div>;
  }

  return (
    <div className="w-full flex h-[calc(100vh-120px)] overflow-hidden bg-white shadow-xl rounded-xl border border-gray-200">
      
      {/* Sidebar */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <button onClick={() => navigate('/')} className="text-sm text-indigo-600 flex items-center hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </button>
          <h2 className="text-xl font-bold text-gray-900 truncate">{roomDetails.name}</h2>
          <p className="text-xs font-mono text-gray-500 mt-1">Code: {roomDetails.join_code}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('discussion')}
            className={`w-full flex items-center px-4 py-2 text-sm rounded-lg ${activeTab === 'discussion' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <MessageSquare className="w-5 h-5 mr-3" /> Discussion
          </button>
          <button 
            onClick={() => setActiveTab('resources')}
            className={`w-full flex items-center px-4 py-2 text-sm rounded-lg ${activeTab === 'resources' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <FileText className="w-5 h-5 mr-3" /> Resources
          </button>
          <button 
            onClick={() => setActiveTab('members')}
            className={`w-full flex items-center px-4 py-2 text-sm rounded-lg ${activeTab === 'members' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <Users className="w-5 h-5 mr-3" /> Members ({members.length})
          </button>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <a
            href={roomDetails.meeting_link}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex justify-center items-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            <Video className="w-5 h-5 mr-2" /> Join Video
          </a>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white overflow-y-auto">
        <div className="h-full p-8 flex flex-col justify-start">
          {activeTab === 'discussion' && (
            <DiscussionBoard roomId={roomDetails.id} currentUser={currentUser} members={members} />
          )}
          {activeTab === 'resources' && (
            <Resources roomId={roomDetails.id} />
          )}
          {activeTab === 'members' && (
            <div className="w-full max-w-lg mx-auto mt-10">
              <h3 className="text-3xl font-extrabold mb-8 text-gray-800 text-center">Room Members</h3>
              <ul className="space-y-4">
                {members.map(member => (
                  <li key={member.id} className="flex items-center p-4 sm:px-6 sm:py-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <img 
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${member.name}&backgroundColor=6366f1,a855f7&textColor=ffffff`} 
                      alt="avatar" 
                      className="w-12 h-12 rounded-full shadow-sm mr-5 ring-2 ring-indigo-50"
                    />
                    <div>
                      <p className="font-bold text-gray-900 text-lg">{member.name}</p>
                      {member.id === roomDetails.created_by && (
                        <span className="inline-block mt-1 px-2.5 py-0.5 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 text-xs font-bold rounded-full border border-indigo-200">
                          Room Creator
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
