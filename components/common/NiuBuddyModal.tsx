import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X, Send, ArrowUpRight } from 'lucide-react-native';
import { AppText } from '../ui/AppText';
import { NiuCrestMark, KineticPulseDot, Reveal, ScalePressable } from '../motion';
import { useMarketplaceListings } from '../../features/marketplace/hooks/useMarketplace';
import {
  HACKATHONS,
  EVENTS_LIST,
  WEBINARS,
} from '../../features/campus/data/campusSeedData';
import { theme } from '../../theme';

interface BuddyLink {
  label: string;
  meta: string;
  route: string;
  params?: Record<string, string>;
}

interface BuddyMessage {
  id: string;
  sender: 'buddy' | 'user';
  text: string;
  links?: BuddyLink[];
}

export interface NiuBuddyModalProps {
  visible: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'Books under ₹400',
  'Upcoming hackathons',
  'December events',
  'Internships & placements',
  'PYQs & study notes',
  'Safe pickup zones',
];

export const NiuBuddyModal: React.FC<NiuBuddyModalProps> = ({ visible, onClose }) => {
  const router = useRouter();
  const { data: listings = [] } = useMarketplaceListings({});
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BuddyMessage[]>([
    {
      id: 'welcome',
      sender: 'buddy',
      text: 'NIU Campus Index ready. Ask for books under budget, hackathons, events, placements, or PYQs.',
    },
  ]);

  const buildReply = (query: string): BuddyMessage => {
    const q = query.toLowerCase();

    if (q.includes('book') || q.includes('₹') || q.includes('under') || q.includes('free') || q.includes('dbms') || q.includes('notes')) {
      const priceMatch = q.match(/(\d{2,4})/);
      const maxPrice = priceMatch ? Number(priceMatch[1]) : null;
      const matches = listings
        .filter((item) => {
          if (q.includes('free')) return item.listingType === 'free';
          if (maxPrice !== null) return item.price <= maxPrice;
          return true;
        })
        .slice(0, 3);

      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text:
          matches.length > 0
            ? `Found ${matches.length} matching NIU Book Exchange listings:`
            : 'No exact match found right now — browse the full NIU Book Exchange to check new drops.',
        links:
          matches.length > 0
            ? matches.map((item) => ({
                label: item.title,
                meta:
                  item.listingType === 'free'
                    ? 'Free Giveaway · NIU Campus'
                    : item.listingType === 'exchange'
                    ? 'Exchange · NIU Campus'
                    : `₹${item.price} · ${item.meetupSpot || 'NIU Central Library'}`,
                route: '/marketplace/[id]',
                params: { id: item.id },
              }))
            : [{ label: 'Open NIU Book Exchange', meta: 'Browse all listings', route: '/marketplace' }],
      };
    }

    if (q.includes('hack') || q.includes('sih') || q.includes('codesprint') || q.includes('team')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: `There are ${HACKATHONS.length} active/upcoming hackathons at NIU right now:`,
        links: HACKATHONS.map((h) => ({
          label: h.title,
          meta: `${h.date} · ${h.prize}`,
          route: '/campus/hackathons',
        })),
      };
    }

    if (q.includes('event') || q.includes('dec') || q.includes('calendar') || q.includes('pass')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: `Here are the ${EVENTS_LIST.length} upcoming NIU campus events with Digital Event Passes:`,
        links: EVENTS_LIST.map((ev) => ({
          label: ev.title,
          meta: `${ev.date} · ${ev.venue}`,
          route: '/campus/events',
        })),
      };
    }

    if (q.includes('webinar') || q.includes('speaker') || q.includes('talk')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: `Upcoming NIU Webinars & Speaker Sessions (with e-Certificates):`,
        links: WEBINARS.map((w) => ({
          label: w.title,
          meta: `${w.speaker} · ${w.date}`,
          route: '/campus/webinars',
        })),
      };
    }

    if (q.includes('career') || q.includes('intern') || q.includes('placement') || q.includes('job')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: 'NIU Placement Cell currently lists 3 verified campus opportunities (Microsoft R&D, NIU Applied AI Lab, and Razorpay NCR Drive) with 1-tap ERP profile applications:',
        links: [
          {
            label: 'Careers & Placement Cell',
            meta: 'Stipends up to ₹80,000/month · Apply with ERP',
            route: '/campus/careers',
          },
        ],
      };
    }

    if (q.includes('pyq') || q.includes('resource') || q.includes('slide') || q.includes('syllabus') || q.includes('exam')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: 'You can browse and bookmark semester PYQs, DBMS/OS lab manuals, and AI/ML Jupyter notebooks inside Academic Resources:',
        links: [
          {
            label: 'NIU Academic Repository',
            meta: 'PYQs, Lecture Slides & Lab Manuals',
            route: '/campus/resources',
          },
        ],
      };
    }

    if (q.includes('pickup') || q.includes('safe') || q.includes('spot') || q.includes('meet')) {
      return {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: 'Verified daylight pickup zones on the NIU campus are: NIU Central Library, SET Block B Atrium, Main Cafeteria, and Admin Block Reception. Always keep meetup chats inside NIU Connect.',
        links: [{ label: 'Open NIU Book Exchange', meta: 'Verified student listings', route: '/marketplace' }],
      };
    }

    return {
      id: `buddy-${Date.now()}`,
      sender: 'buddy',
      text: 'I can help you find textbooks under a budget, check NIU CodeSprint & SIH hackathons, view December events, or browse webinars. Try one of the quick shortcuts below!',
      links: [
        { label: 'NIU Book Exchange', meta: 'Textbooks, notes & campus gear', route: '/marketplace' },
        { label: 'Hackathons & Team Builder', meta: "NIU CodeSprint '26 & SIH", route: '/campus/hackathons' },
        { label: 'Events Calendar', meta: 'RSVP & Digital Event Passes', route: '/campus/events' },
      ],
    };
  };

  const handleSend = (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query) return;

    const userMsg: BuddyMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
    };
    const reply = buildReply(query);
    setMessages((prev) => [...prev, userMsg, reply]);
    if (!textOverride) setInput('');
  };

  const handleNavigate = (link: BuddyLink) => {
    onClose();
    if (link.params) {
      router.push({ pathname: link.route as any, params: link.params });
    } else {
      router.push(link.route as any);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissLayer} onPress={onClose} />
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.sparkleCircle}>
                <NiuCrestMark size={20} inverted />
              </View>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <AppText variant="h3" serif style={{ color: '#FFFFFF' }}>
                    NIU Buddy
                  </AppText>
                  <KineticPulseDot color="#86EFAC" size={6} />
                </View>
                <AppText variant="caption" style={{ color: '#E8E8EC' }}>
                  Campus Index · Noida International University
                </AppText>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {messages.length > 1 && (
                <Pressable
                  onPress={() => setMessages(messages.slice(0, 1))}
                  style={styles.clearBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Reset NIU Buddy conversation"
                >
                  <AppText variant="caption" style={{ color: '#FFFFFF', fontSize: 11 }}>
                    Clear
                  </AppText>
                </Pressable>
              )}
              <Pressable
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Close NIU Buddy"
              >
                <X size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Quick Prompt Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickPromptsRow}
            style={styles.quickPromptsWrap}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => handleSend(prompt)}
                style={styles.promptChip}
              >
                <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                  {prompt}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>

          {/* Messages Feed */}
          <ScrollView style={styles.messagesScroll} contentContainerStyle={styles.messagesContent}>
            {messages.map((msg) => (
              <Reveal
                key={msg.id}
                distance={6}
                duration={240}
                style={[
                  styles.bubble,
                  msg.sender === 'user' ? styles.userBubble : styles.buddyBubble,
                ]}
              >
                <AppText
                  variant="bodySmall"
                  style={{
                    color: msg.sender === 'user' ? '#FFFFFF' : theme.colors.textPrimary,
                    lineHeight: 20,
                  }}
                >
                  {msg.text}
                </AppText>
                {msg.links && msg.links.length > 0 && (
                  <View style={styles.linksStack}>
                    {msg.links.map((link, idx) => (
                      <ScalePressable
                        key={`${link.label}-${idx}`}
                        onPress={() => handleNavigate(link)}
                        contentStyle={styles.linkCard}
                      >
                        <View style={{ flex: 1 }}>
                          <AppText variant="captionMedium" color="primary" numberOfLines={1}>
                            {link.label}
                          </AppText>
                          <AppText variant="caption" color="secondary" numberOfLines={1}>
                            {link.meta}
                          </AppText>
                        </View>
                        <ArrowUpRight size={15} color={theme.colors.maroon} />
                      </ScalePressable>
                    ))}
                  </View>
                )}
              </Reveal>
            ))}
          </ScrollView>

          {/* Input Bar */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ask about books, hackathons, events..."
              placeholderTextColor={theme.colors.textMuted}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => handleSend()}
            />
            <Pressable
              onPress={() => handleSend()}
              style={[styles.sendBtn, !input.trim() && { opacity: 0.45 }]}
              disabled={!input.trim()}
              accessibilityRole="button"
              accessibilityLabel="Ask NIU Buddy"
            >
              <Send size={15} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 32, 39, 0.52)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  dismissLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '82%',
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sparkleCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  quickPromptsWrap: {
    maxHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  quickPromptsRow: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  promptChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  messagesScroll: {
    flexGrow: 0,
    maxHeight: 360,
  },
  messagesContent: {
    padding: 14,
    gap: 10,
  },
  bubble: {
    maxWidth: '90%',
    borderRadius: theme.radius.lg,
    padding: 12,
  },
  buddyBubble: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: theme.colors.maroon,
  },
  linksStack: {
    marginTop: 10,
    gap: 6,
  },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    height: 40,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 14,
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.regular,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.maroon,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
