import {
  Atom,
  Bot,
  Box,
  Braces,
  Brain,
  Code2,
  Coffee,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Github,
  Globe,
  Grid2x2,
  Layers,
  Layout,
  Linkedin,
  Mail,
  MessageSquare,
  Network,
  Palette,
  Send,
  Server,
  Sparkles,
  Terminal,
  Webhook,
  Wind,
  Zap,
} from 'lucide-react';

export function DynamicIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  const key = (name || '').toLowerCase();
  switch (key) {
    case 'github':
      return <Github className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'mail':
    case 'email':
      return <Mail className={className} />;
    case 'globe':
    case 'web':
      return <Globe className={className} />;
    case 'code':
    case 'leetcode':
      return <Code2 className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'braces':
      return <Braces className={className} />;
    case 'layout':
      return <Layout className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'grid':
      return <Grid2x2 className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'webhook':
      return <Webhook className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'message':
      return <MessageSquare className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'git':
      return <GitBranch className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'send':
      return <Send className={className} />;
    default:
      return <ExternalLink className={className} />;
  }
}
