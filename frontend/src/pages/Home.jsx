import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function Home({ currentUser, setCurrentUser }) {
  const [name, setName] = useState("");
  const [roomName, setRoomName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [activeTab, setActiveTab] = useState('my_rooms');
  const [myRooms, setMyRooms] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      fetchMyRooms();
    }
  }, [currentUser]);

  const fetchMyRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/users/${currentUser.id}/rooms`);
      setMyRooms(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!name) return;
    
    try {
      const res = await axios.post(`${API_URL}/users/`, {
        name,
        email: null
      });
      const user = res.data;
      setCurrentUser(user);
      localStorage.setItem('nur_user', JSON.stringify(user));
    } catch (err) {
      console.error(err);
      alert("Failed to login");
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomName || !currentUser) return;
    
    try {
      const res = await axios.post(`${API_URL}/rooms/`, {
        name: roomName,
        created_by: currentUser.id
      });
      const room = res.data;
      navigate(`/room/${room.join_code}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create room");
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!joinCode || !currentUser) return;
    
    try {
      const res = await axios.post(`${API_URL}/rooms/join/`, {
        join_code: joinCode,
        user_id: currentUser.id
      });
      const room = res.data;
      navigate(`/room/${room.join_code}`);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 404) {
        alert("Room not found");
      } else {
        alert("Failed to join room");
      }
    }
  };

  if (!currentUser) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Welcome to Nur</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Enter your name to start</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" 
              placeholder="e.g. John Doe"
              required
            />
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all active:scale-[0.98]">
            Continue
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl flex flex-col space-y-6">
      <div className="flex border-b border-gray-200">
        <button
          className={`py-3 px-6 font-medium text-sm focus:outline-none ${activeTab === 'my_rooms' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('my_rooms')}
        >
          My Rooms
        </button>
        <button
          className={`py-3 px-6 font-medium text-sm focus:outline-none ${activeTab === 'join_create' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('join_create')}
        >
          Join / Create Room
        </button>
      </div>

      {activeTab === 'my_rooms' && (
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl shadow-indigo-100/50 border border-gray-100">
          <h3 className="text-2xl font-bold mb-6 text-gray-800">My Joined Rooms</h3>
          {myRooms.length === 0 ? (
            <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <p className="text-gray-500 font-medium mb-2">You haven't joined any rooms yet.</p>
              <p className="text-sm text-gray-400">Head over to the Join/Create tab to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myRooms.map(room => (
                <div 
                  key={room.id} 
                  onClick={() => navigate(`/room/${room.join_code}`)}
                  className="p-6 bg-white border border-gray-100 rounded-xl shadow-sm hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100 hover:border-indigo-300 cursor-pointer transition-all duration-300 flex flex-col items-start group"
                >
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl mb-4 group-hover:scale-110 transition-transform">
                    {room.name.charAt(0).toUpperCase()}
                  </div>
                  <h4 className="font-bold text-lg text-gray-800 mb-2 truncate w-full group-hover:text-indigo-600 transition-colors" title={room.name}>{room.name}</h4>
                  <p className="text-xs text-gray-500 font-mono mt-auto pt-4 border-t border-gray-50 w-full flex justify-between items-center">
                    <span>Code:</span>
                    <span className="bg-gray-100 px-2 py-1 rounded text-gray-600 font-bold tracking-wider">{room.join_code}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'join_create' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl shadow-indigo-100/50 border border-gray-100 hover:shadow-2xl transition-shadow">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">Create a Room</h3>
            <form onSubmit={handleCreateRoom} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Room Name</label>
                <input 
                  type="text" 
                  value={roomName} 
                  onChange={(e) => setRoomName(e.target.value)}
                  className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 border transition-all" 
                  placeholder="e.g. Physics 101 Study Group"
                  required
                />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 rounded-xl font-bold shadow-md hover:shadow-lg hover:opacity-90 transition-all active:scale-[0.98]">
                Create Room
              </button>
            </form>
          </div>

          <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl shadow-indigo-100/50 border border-gray-100 hover:shadow-2xl transition-shadow">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">Join a Room</h3>
            <form onSubmit={handleJoinRoom} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Room Code</label>
                <input 
                  type="text" 
                  value={joinCode} 
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="mt-1 block w-full rounded-xl border-gray-300 shadow-sm focus:border-gray-800 focus:ring-2 focus:ring-gray-200 p-3 border tracking-widest font-mono uppercase transition-all" 
                  placeholder="e.g. e2a1c0d4"
                  required
                />
              </div>
              <button type="submit" className="w-full bg-gray-800 text-white p-3 rounded-xl font-bold shadow-md hover:bg-gray-900 hover:shadow-lg transition-all active:scale-[0.98]">
                Join Room
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
