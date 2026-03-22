'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/major/history/sidebar';
import { ChatWindow } from '@/components/major/history/chat-window';
import { MembersList } from '@/components/major/members-list';
import { NotificationsView } from '@/components/major/notifications-view';
import { SettingsView } from '@/components/major/settings-view';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

// --- Types ---
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  title: string;
  date: string;
  preview: string;
  messages: Message[];
}

// --- Dummy Data ---
const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    title: 'Analyse rapport SAA Janvier',
    date: 'Hier, 14:20',
    preview: 'L\'analyse du rapport SAA pour janvier montre une augmentation de 15% des consultations...',
    messages: [
      { id: 'm1', role: 'user', content: 'Peux-tu analyser le rapport SAA de janvier pour le centre de santé ?', timestamp: '14:20' },
      { id: 'm2', role: 'assistant', content: 'Bien sûr. D\'après les données, on observe une hausse de 15% des consultations prénatales par rapport à décembre.', timestamp: '14:21' },
      { id: 'm3', role: 'user', content: 'Qu\'en est-il de la couverture vaccinale ?', timestamp: '14:22' },
      { id: 'm4', role: 'assistant', content: 'La couverture vaccinale reste stable à 92%, mais il y a une légère baisse sur le BCG dans la zone nord.', timestamp: '14:23' },
      { id: 'm5', role: 'user', content: 'Quelles actions recommandes-tu ?', timestamp: '14:24' },
      { id: 'm6', role: 'assistant', content: 'Je recommande de renforcer les sensibilisations mobiles dans la zone nord et de vérifier les stocks de vaccins BCG.', timestamp: '14:25' },
    ]
  },
  {
    id: '2',
    title: 'Comparaison Analamanga vs Atsinanana',
    date: '15 Mars, 09:45',
    preview: 'Comparaison des indicateurs de performance entre les deux provinces sur le dernier trimestre...',
    messages: [
      { id: 'm1', role: 'user', content: 'Compare les performances d\'Analamanga et Atsinanana sur le T1.', timestamp: '09:45' },
      { id: 'm2', role: 'assistant', content: 'Analamanga affiche un taux de validation des rapports de 98%, tandis qu\'Atsinanana est à 85%.', timestamp: '09:46' },
      { id: 'm3', role: 'user', content: 'Pourquoi un tel écart ?', timestamp: '09:47' },
      { id: 'm4', role: 'assistant', content: 'L\'écart semble lié à l\'accès internet limité dans certains districts reculés d\'Atsinanana.', timestamp: '09:48' },
      { id: 'm5', role: 'user', content: 'Est-ce que le nombre d\'infirmières influence cela ?', timestamp: '09:49' },
      { id: 'm6', role: 'assistant', content: 'Oui, Atsinanana a un ratio infirmière/population plus faible (1/2500) contre 1/1200 à Analamanga.', timestamp: '09:50' },
      { id: 'm7', role: 'user', content: 'Merci pour ces précisions.', timestamp: '09:51' },
      { id: 'm8', role: 'assistant', content: 'À votre service, Major. Souhaitez-vous un graphique détaillé ?', timestamp: '09:52' },
    ]
  }
];

export default function MajorPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [view, setView] = useState<'chat' | 'members' | 'notifications' | 'settings'>('chat');

  // Authentication check
  useEffect(() => {
    if (user && user.role?.toLowerCase() !== 'major') {
      router.push('/dashboard');
    }
    setLoading(false);
  }, [user, router]);

  if (!user || user.role?.toLowerCase() !== 'major') {
    return null;
  }

  const handleNewChat = () => {
    setSelectedId(null);
    setIsSidebarOpen(false);
    setView('chat');
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleSendMessage = async (content: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp
    };

    let currentConvId = selectedId;

    // 1. Update UI with user message
    if (selectedId) {
      setConversations(prev => prev.map(conv => {
        if (conv.id === selectedId) {
          return { ...conv, messages: [...conv.messages, newUserMessage] };
        }
        return conv;
      }));
    } else {
      const newId = Date.now().toString();
      const newConv: Conversation = {
        id: newId,
        title: content.substring(0, 30) + (content.length > 30 ? '...' : ''),
        date: 'À l\'instant',
        preview: content,
        messages: [newUserMessage]
      };
      setConversations(prev => [newConv, ...prev]);
      setSelectedId(newId);
      currentConvId = newId;
    }

    // 2. Add "Thinking..." message
    const thinkingId = (Date.now() + 1).toString();
    const thinkingMessage: Message = {
      id: thinkingId,
      role: 'assistant',
      content: '...',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConversations(prev => prev.map(conv => {
      if (conv.id === currentConvId) {
        return { ...conv, messages: [...conv.messages, thinkingMessage] };
      }
      return conv;
    }));

    // 2.1 Set a timer to show "Patienter" message if it takes more than 2 seconds
    const patienterTimer = setTimeout(() => {
      setConversations(prev => prev.map(conv => {
        if (conv.id === currentConvId) {
          return {
            ...conv,
            messages: conv.messages.map(msg =>
              msg.id === thinkingId && msg.content === '...'
                ? { ...msg, content: "Veuillez patienter, l'analyse est en cours..." }
                : msg
            )
          };
        }
        return conv;
      }));
    }, 2000);

    try {
      // 3. Call Real API
      const token = localStorage.getItem('token');
      const response = await fetch('/api/major/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: content,
          user: { id: user.id, name: user.nom_complet },
          conversationId: currentConvId
        }),
      });

      clearTimeout(patienterTimer);
      const data = await response.json();

      // Robust JSON extraction
      let aiResponseText = "";
      if (typeof data === 'string') {
        aiResponseText = data;
      } else if (Array.isArray(data) && data.length > 0) {
        aiResponseText = data[0].analyse || data[0].output || data[0].response || data[0].message || JSON.stringify(data[0]);
      } else if (typeof data === 'object' && data !== null) {
        aiResponseText = data.analyse || data.output || data.response || data.message || data.text || (data.data && data.data.text) || JSON.stringify(data);
      } else {
        aiResponseText = "Désolé, je n'ai pas pu générer de réponse.";
      }

      // 4. Replace "Thinking..." with real response
      setConversations(prev => prev.map(conv => {
        if (conv.id === currentConvId) {
          return {
            ...conv,
            messages: conv.messages.map(msg =>
              msg.id === thinkingId ? { ...msg, content: aiResponseText } : msg
            )
          };
        }
        return conv;
      }));
    } catch (error) {
      clearTimeout(patienterTimer);
      console.error('API Error:', error);
      setConversations(prev => prev.map(conv => {
        if (conv.id === currentConvId) {
          return {
            ...conv,
            messages: conv.messages.map(msg =>
              msg.id === thinkingId ? { ...msg, content: "Erreur de connexion avec l'IA. Veuillez réessayer." } : msg
            )
          };
        }
        return conv;
      }));
    }
  };

  const selectedConversation = conversations.find(c => c.id === selectedId);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        selectedId={selectedId || ''}
        onSelect={(id) => {
          setSelectedId(id);
          setView('chat');
          setIsSidebarOpen(false);
        }}
        onNewChat={handleNewChat}
        onLogout={handleLogout}
        onShowMembers={() => {
          setView('members');
          setIsSidebarOpen(false);
        }}
        onShowNotifications={() => {
          setView('notifications');
          setIsSidebarOpen(false);
        }}
        onShowSettings={() => {
          setView('settings');
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {view === 'chat' ? (
          <ChatWindow
            title={selectedConversation?.title || "Nouvelle Analyse"}
            messages={selectedConversation?.messages || []}
            onBack={() => setIsSidebarOpen(true)}
            onSendMessage={handleSendMessage}
            isReadOnly={false}
          />
        ) : view === 'members' ? (
          <MembersList onBack={() => setIsSidebarOpen(true)} />
        ) : view === 'notifications' ? (
          <NotificationsView onBack={() => setIsSidebarOpen(true)} />
        ) : (
          <SettingsView onBack={() => setIsSidebarOpen(true)} />
        )}
      </div>
    </div>
  );
}
