import { ChatProvider } from './contexts/ChatContext';
import { ChatInterface } from './components/ChatInterface';
import { Header } from './components/Header';

function App() {
  return (
    <ChatProvider>
      <div className="flex flex-col h-screen bg-gray-50">
        <Header />
        <div className="flex-1 overflow-hidden">
          <ChatInterface />
        </div>
      </div>
    </ChatProvider>
  );
}

export default App;