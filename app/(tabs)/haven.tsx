import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  HavenCitation,
  askHaven,
} from '../../utils/havenClient';

type HavenMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: HavenCitation[];
  groundingStatus?: string;
};

const QUICK_ACTIONS = [
  'What am I missing in this inspection?',
  'Find the regulatory reference for inspection powers.',
  'Summarize my findings clearly.',
  'Check facility history and compliance risk.',
  'Draft an officer recommendation from recorded facts.',
];

function citationText(citation: HavenCitation) {
  return [
    citation.title,
    citation.legal_number,
    citation.section,
    citation.page_start ? `page ${citation.page_start}` : '',
  ]
    .filter(Boolean)
    .join(' • ');
}

export default function HavenScreen() {
  const { inspectionId } = useLocalSearchParams<{
    inspectionId?: string;
  }>();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(
    'Ask H.A.V.E.N about inspections, legal references, missing information, recommendations, or facility context.'
  );
  const [messages, setMessages] = useState<HavenMessage[]>([]);
  const [conversationId, setConversationId] =
    useState<string | null>(null);
  const [citations, setCitations] = useState<HavenCitation[]>([]);
  const [groundingStatus, setGroundingStatus] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(prompt = question) {
    const nextQuestion = prompt.trim();
    if (!nextQuestion || loading) return;

    try {
      setLoading(true);
      setQuestion('');
      setMessages((current) => [
        ...current,
        {
          id: `user-${Date.now()}`,
          role: 'user',
          content: nextQuestion,
        },
      ]);

      const result = await askHaven({
        question: nextQuestion,
        conversationId,
        context: {
          type: inspectionId ? 'inspection' : 'general',
          inspection_id: inspectionId || null,
        },
      });

      setConversationId(result.conversation_id);
      setAnswer(result.answer);
      setCitations(result.citations || []);
      setGroundingStatus(result.grounding_status || '');
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.answer,
          citations: result.citations || [],
          groundingStatus: result.grounding_status || '',
        },
      ]);
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : 'H.A.V.E.N could not answer right now.';
      setAnswer(errorText);
      setCitations([]);
      setGroundingStatus('error');
      setMessages((current) => [
        ...current,
        {
          id: `assistant-error-${Date.now()}`,
          role: 'assistant',
          content: errorText,
          groundingStatus: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>FIELD INTELLIGENCE</Text>
        <Text style={styles.title}>H.A.V.E.N</Text>
        <Text style={styles.subtitle}>
          Shared EPA intelligence for mobile and desktop. Legal answers are
          grounded in retrieved authoritative sources.
        </Text>

        {inspectionId ? (
          <View style={styles.contextCard}>
            <Ionicons name="document-text-outline" size={22} color="#34d399" />
            <View style={styles.contextText}>
              <Text style={styles.contextTitle}>Inspection context attached</Text>
              <Text style={styles.contextMeta}>{inspectionId}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Pressable
              key={action}
              style={styles.quickButton}
              onPress={() => submit(action)}
            >
              <Text style={styles.quickText}>{action}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.answerCard}>
          <View style={styles.answerHeader}>
            <Text style={styles.answerTitle}>Conversation</Text>
            {groundingStatus ? (
              <Text style={styles.groundingStatus}>
                {groundingStatus.replace(/_/g, ' ')}
              </Text>
            ) : null}
          </View>
          {messages.length === 0 ? (
            <Text style={styles.answerText}>{answer}</Text>
          ) : (
            messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageBubble,
                  message.role === 'user'
                    ? styles.userBubble
                    : styles.assistantBubble,
                ]}
              >
                {message.role === 'assistant' && message.groundingStatus ? (
                  <Text style={styles.messageMeta}>
                    {message.groundingStatus.replace(/_/g, ' ')}
                  </Text>
                ) : null}
                <Text
                  style={[
                    styles.messageText,
                    message.role === 'user'
                      ? styles.userMessageText
                      : styles.assistantMessageText,
                  ]}
                >
                  {message.content}
                </Text>
                {message.citations?.length ? (
                  <View style={styles.inlineSources}>
                    {message.citations.map((citation, index) => (
                      <Text
                        key={`${citation.chunk_id || index}`}
                        style={styles.inlineSourceText}
                      >
                        {citationText(citation)}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>

        <View style={styles.askCard}>
          <Text style={styles.askLabel}>Ask H.A.V.E.N</Text>
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask about a finding, legal reference, or missing evidence..."
            placeholderTextColor="#64748b"
            multiline
            style={styles.input}
          />
          <Pressable
            style={[styles.sendButton, loading && styles.disabledButton]}
            onPress={() => submit()}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#020617" />
            ) : (
              <>
                <Ionicons name="send-outline" size={18} color="#020617" />
                <Text style={styles.sendText}>Send</Text>
              </>
            )}
          </Pressable>
        </View>

        {citations.length > 0 ? (
          <View style={styles.sourcesCard}>
            <Text style={styles.sourcesTitle}>Sources</Text>
            {citations.map((citation, index) => (
              <Text
                key={`${citation.chunk_id || index}`}
                style={styles.sourceText}
              >
                {citationText(citation)}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    paddingTop: 70,
    paddingHorizontal: 22,
    paddingBottom: 120,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 10,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 22,
  },
  contextCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    backgroundColor: '#071724',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  contextText: {
    marginLeft: 12,
    flex: 1,
  },
  contextTitle: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 13,
  },
  contextMeta: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 3,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  quickButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    backgroundColor: 'rgba(52, 211, 153, 0.09)',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  quickText: {
    color: '#a7f3d0',
    fontWeight: '800',
    fontSize: 11,
  },
  askCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    padding: 16,
    marginBottom: 18,
  },
  askLabel: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  input: {
    minHeight: 110,
    color: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 14,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  sendButton: {
    marginTop: 12,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#34d399',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledButton: {
    opacity: 0.7,
  },
  sendText: {
    color: '#020617',
    fontWeight: '900',
  },
  answerCard: {
    borderRadius: 22,
    backgroundColor: '#f8fafc',
    padding: 16,
    marginBottom: 18,
  },
  answerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  answerTitle: {
    color: '#047857',
    fontWeight: '900',
    fontSize: 13,
  },
  groundingStatus: {
    color: '#475569',
    fontSize: 10,
    textTransform: 'uppercase',
    flexShrink: 1,
    textAlign: 'right',
  },
  answerText: {
    color: '#0f172a',
    lineHeight: 21,
    fontSize: 13,
  },
  messageBubble: {
    borderRadius: 18,
    padding: 13,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    backgroundColor: '#059669',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    maxWidth: '94%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  messageMeta: {
    color: '#047857',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#ffffff',
  },
  assistantMessageText: {
    color: '#0f172a',
  },
  inlineSources: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    marginTop: 10,
    paddingTop: 8,
  },
  inlineSourceText: {
    color: '#64748b',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 4,
  },
  sourcesCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.25)',
    backgroundColor: 'rgba(34, 211, 238, 0.08)',
    padding: 14,
  },
  sourcesTitle: {
    color: '#22d3ee',
    fontWeight: '900',
    fontSize: 12,
    marginBottom: 8,
  },
  sourceText: {
    color: '#cbd5e1',
    fontSize: 11,
    lineHeight: 18,
    marginBottom: 6,
  },
});
