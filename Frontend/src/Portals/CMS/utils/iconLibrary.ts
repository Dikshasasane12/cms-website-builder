import {
  Activity, ArrowRight, Award, Banknote, Bell, BookOpen, Boxes, Brain, Briefcase,
  Building2, Calendar, Check, Clock, Cloud, Code, Cog, Cpu, CreditCard, Database,
  FileText, Fingerprint, Globe, GraduationCap, Handshake, Headphones, Heart,
  HeartPulse, KeyRound, Landmark, Layers, Lightbulb, Lock, Mail, MapPin,
  MessageCircle, Navigation, Network, Phone, Plug, Radio, Rocket, Search, Settings, Shield,
  ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Stethoscope, Truck, User,
  Users, Workflow, Zap,
  type LucideIcon,
} from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  Activity, ArrowRight, Award, Banknote, Bell, BookOpen, Boxes, Brain, Briefcase,
  Building2, Calendar, Check, Clock, Cloud, Code, Cog, Cpu, CreditCard, Database,
  FileText, Fingerprint, Globe, GraduationCap, Handshake, Headphones, Heart,
  HeartPulse, KeyRound, Landmark, Layers, Lightbulb, Lock, Mail, MapPin,
  MessageCircle, Navigation, Network, Phone, Plug, Radio, Rocket, Search, Settings, Shield,
  ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Stethoscope, Truck, User,
  Users, Workflow, Zap,
};

export const ICON_NAMES = Object.keys(ICONS);

export function getIcon(name?: string): LucideIcon {
  return (name && ICONS[name]) || Sparkles;
}