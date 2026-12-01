import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, Send, Video, Mic, Share2, Plus, MessageSquare } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

interface Room {
  id: number;
  roomName: string;
}

interface Message {
  id?: number;
  roomId: number;
  senderId: number;
  message: string;
  senderName?: string;
  createdAt?: string;
}

const GroupStudy: React.FC = () => {
  const { user } = useAuth();

  const getSenderName = (senderId: number) => {
    if (user && senderId === user.userId) return user.username;
    if (senderId === 1) return 'Admin';
    if (senderId === 99) return 'Emily CS (AI Buddy)';
    if (senderId === 100) return 'Sophia Chem (AI Buddy)';
    if (senderId === 101) return 'Daniel Physics (AI Buddy)';
    return 'Peer';
  };
  
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [peers, setPeers] = useState<string[]>(['Emily CS', 'Daniel Physics', 'Sophia Chem']);

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Fetch rooms list
  const fetchRooms = () => {
    api.get('/rooms')
      .then((res) => {
        setRooms(res.data);
        if (res.data.length > 0 && !activeRoom) {
          selectRoom(res.data[0]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchRooms();
    return () => {
      disconnectWebSocket();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectRoom = (room: Room) => {
    setActiveRoom(room);
    setMessages([]);
    
    // Fetch historical messages for the room
    api.get(`/rooms/${room.id}/messages`)
      .then((res) => {
        const mapped = res.data.map((m: any) => ({
          ...m,
          senderName: getSenderName(m.senderId)
        }));
        setMessages(mapped);
      })
      .catch(() => {});

    // Setup WebSockets
    connectWebSocket(room.id);
  };

  const connectWebSocket = (roomId: number) => {
    disconnectWebSocket();

    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('Connected to WebSocket!');
      client.subscribe(`/topic/messages/${roomId}`, (message) => {
        const receivedMsg: Message = JSON.parse(message.body);
        receivedMsg.senderName = getSenderName(receivedMsg.senderId);
        setMessages((prev) => [...prev, receivedMsg]);
      });
    };

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
      setupMockInterval(); // Fallback to mock interval chat if broker fails
    };

    client.activate();
    stompClientRef.current = client;
  };

  const disconnectWebSocket = () => {
    if (stompClientRef.current) {
      stompClientRef.current.deactivate();
      stompClientRef.current = null;
    }
  };

  // Smart Mock Chat simulation fallback
  const setupMockInterval = () => {
    console.warn("WebSocket broker unavailable, using Mock Interval Chat system.");
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeRoom || !user) return;

    const chatMsg: Message = {
      roomId: activeRoom.id,
      senderId: user.userId,
      message: inputMessage,
      senderName: user.username
    };

    // If WebSocket is connected, send message through broker
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: `/app/chat/${activeRoom.id}`,
        body: JSON.stringify(chatMsg)
      });
    } else {
      // Fallback: save to DB and render locally
      try {
        const response = await api.post(`/rooms/${activeRoom.id}/messages`, chatMsg);
        setMessages((prev) => [...prev, { ...chatMsg, senderName: user.username }]);
        
        // Simulate immediate peer reply mock
        setTimeout(() => {
          setMessages((prev) => [
            ...prev, 
            { 
              roomId: activeRoom.id, 
              senderId: 99, 
              message: "Good question, let's verify that formula together using Aegis AI helper.", 
              senderName: "Emily CS" 
            }
          ]);
        }, 1500);
      } catch (err) {
        // Render locally for offline simulation
        setMessages((prev) => [...prev, chatMsg]);
      }
    }

    setInputMessage('');
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !user) return;

    try {
      const response = await api.post('/rooms', {
        roomName: newRoomName,
        createdBy: user.userId
      });
      fetchRooms();
      setShowAddRoomModal(false);
      setNewRoomName('');
      selectRoom(response.data);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create study room.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[80vh]">
      
      {/* Rooms Directory Sidebar */}
      <div className="lg:col-span-1 p-5 glass-panel rounded-3xl flex flex-col justify-between shadow-premium dark:shadow-premium-dark">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Study Rooms</h3>
            <button 
              onClick={() => setShowAddRoomModal(true)}
              className="p-1 text-indigo-500 hover:bg-indigo-500/10 rounded-full"
              aria-label="Add study room"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="space-y-1.5">
            {rooms.map(room => (
              <button
                key={room.id}
                onClick={() => selectRoom(room)}
                className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  activeRoom?.id === room.id ? 'bg-indigo-500/10 text-indigo-500' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <MessageSquare size={14} />
                <span>{room.roomName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Video readiness mock */}
        <div className="p-3 bg-slate-100/50 dark:bg-slate-800/20 rounded-2xl border border-slate-200/20">
          <span className="text-[10px] text-indigo-500 font-extrabold uppercase mb-2 block">Voice/Video Call Ready</span>
          <div className="flex gap-2">
            <button className="flex-1 p-2 bg-slate-200 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-xl text-xs flex justify-center items-center transition-all">
              <Mic size={14} />
            </button>
            <button className="flex-1 p-2 bg-slate-200 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-xl text-xs flex justify-center items-center transition-all">
              <Video size={14} />
            </button>
            <button className="flex-1 p-2 bg-slate-200 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-xl text-xs flex justify-center items-center transition-all">
              <Share2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat Panel Area */}
      <div className="lg:col-span-3 p-5 glass-panel rounded-3xl shadow-premium dark:shadow-premium-dark flex flex-col h-full overflow-hidden justify-between">
        {activeRoom ? (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            
            {/* Header info */}
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800 pb-3 bg-white/20 dark:bg-slate-900/10 mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-850 dark:text-white">{activeRoom.roomName}</h3>
                <span className="text-[10px] text-slate-400 font-medium">Active Peers: {peers.join(', ')}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Sync Live</span>
              </div>
            </div>

            {/* Message area */}
            <div className="flex-grow overflow-y-auto space-y-3 pr-1">
              {messages.map((msg, index) => {
                const isSelf = msg.senderId === user?.userId;
                return (
                  <div key={index} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-500 font-bold mb-1 mx-1">{msg.senderName}</span>
                    <div className={`p-3 rounded-2xl text-xs max-w-[70%] leading-relaxed ${
                      isSelf 
                        ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none'
                    }`}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input form */}
            <form onSubmit={handleSendMessage} className="flex gap-3 border-t border-slate-150 dark:border-slate-800 pt-4 mt-4 bg-transparent">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type dynamic message here..."
                className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-800 dark:text-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold border-b-[4px] border-indigo-700 active:translate-y-[1px]"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-center">
            <Users size={36} className="text-slate-500 mb-2" />
            <p className="text-xs text-slate-400 font-bold">Select or create a study room to begin sync chat.</p>
          </div>
        )}
      </div>

      {/* Room Addition Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Create Study Room</h3>
            
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Room Name</label>
                <input
                  type="text"
                  required
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g. Calculus Cramming Group"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-2xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                >
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupStudy;
