import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { ArrowLeft, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button, Card, ErrorMessage, Loading, PageTitle } from '../components/UI';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export default function ChatPage() {
  const { applicationId } = useParams();
  const { user } = useAuth();
  const [application, setApplication] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const token = localStorage.getItem('moneymaker_token');

  useEffect(() => {
    let active = true;
    Promise.all([api(`/applications/${applicationId}`), api(`/chat/${applicationId}/messages`)]).then(([applicationResult, messageResult]) => {
      if (!active) return;
      setApplication(applicationResult.data.application);
      setMessages(messageResult.data.items);
    }).catch((err) => setError(err.message));
    const socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    socket.on('connect', () => {
      setConnected(true);
      socket.emit('chat:join', { applicationId }, (result) => { if (!result?.success) setError(result?.message || 'Unable to join this conversation.'); });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (err) => setError(err.message));
    socket.on('chat:message:new', (message) => setMessages((current) => current.some((item) => item._id === message._id) ? current : [...current, message]));
    return () => { active = false; socket.disconnect(); };
  }, [applicationId, token]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  function send(event) {
    event.preventDefault();
    if (!body.trim() || !socketRef.current?.connected || sending) return;
    setSending(true); setError('');
    socketRef.current.emit('chat:message', { applicationId, body }, (result) => {
      if (!result?.success) setError(result?.message || 'Unable to send message.');
      else setBody('');
      setSending(false);
    });
  }

  if (!application && !error) return <Loading />;
  const otherPerson = application?.applicant?.name;
  return <div className="page-stack"><Link to="/applications" className="text-link"><ArrowLeft size={15} /> Back to applications</Link><PageTitle eyebrow="PRIVATE APPLICATION CHAT" title="Keep the conversation going." description={application?.opportunity?.title ? `Conversation about ${application.opportunity.title}` : 'A private conversation between candidate and recruiter.'} /><Card className="chat-card"><div className="chat-header"><div><strong>{application?.opportunity?.title || 'Application conversation'}</strong><small>{application?.opportunity?.company || 'MoneyMaker'} · {connected ? 'Connected' : 'Connecting…'}</small></div><span className={`connection-pill ${connected ? 'is-online' : ''}`}><i /> {connected ? 'Live' : 'Offline'}</span></div><div className="chat-messages">{messages.length ? messages.map((message) => <div className={`chat-message ${String(message.sender?._id || message.sender) === String(user._id) ? 'own-message' : 'other-message'}`} key={message._id}><div className="chat-bubble"><p>{message.body}</p><small>{message.sender?.name || 'Participant'} · {new Date(message.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</small></div></div>) : <div className="chat-empty"><span>✳</span><strong>Start with a hello.</strong><small>Use this space to ask questions, share context and coordinate next steps.</small></div>}<div ref={bottomRef} /></div><ErrorMessage>{error}</ErrorMessage><form className="chat-compose" onSubmit={send}><input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message…" maxLength="2000" disabled={!connected} /><Button disabled={!connected || !body.trim() || sending}><Send size={16} /> Send</Button></form></Card></div>;
}
