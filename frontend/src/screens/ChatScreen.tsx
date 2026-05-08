import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';
import { useAnalysis } from '../hooks/usePersona';
import { useMemory } from '../hooks/usePersona';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  analysis?: any;
}

export function ChatScreen({ route }: any) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [targetName, setTargetName] = useState(route?.params?.target || '');
  const { analyze, loading: analyzing, result } = useAnalysis();
  const { store: storeMemory } = useMemory('user_001');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = async () => {
    if (!input.trim() || !targetName.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Analyze the message
    const analysisResult = await analyze({
      user_id: 'user_001',
      target_name: targetName,
      message: userMsg.content,
    });

    // Store in memory
    await storeMemory({
      target_name: targetName,
      content: userMsg.content,
      tags: [targetName],
    });

    // Build response
    let responseContent = '无法分析此消息。';
    if (analysisResult) {
      const r = analysisResult;
      responseContent = `📊 **分析结果**\n\n` +
        `**关系类型**: ${r.classification?.type || '未知'} (${r.classification?.confidence || 0}%)\n` +
        `**情感倾向**: ${r.emotion?.primary || '中性'} (强度: ${r.emotion?.intensity || 0}/10)\n` +
        `**时机评估**: ${r.timing?.phase || '未知'}阶段\n` +
        `**风险等级**: ${r.risk?.level || '未知'}\n\n` +
        `💡 **建议**: ${r.policy?.action || '暂无'}\n` +
        `📝 ${r.policy?.reason || ''}`;

      if (r.message?.template) {
        responseContent += `\n\n📨 **推荐回复**:\n"${r.message.template}"`;
      }
    }

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: responseContent,
      timestamp: new Date(),
      analysis: analysisResult,
    };
    setMessages(prev => [...prev, assistantMsg]);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.msgBubble, item.role === 'user' ? styles.msgUser : styles.msgAssistant]}>
      <Text style={[styles.msgText, item.role === 'user' ? styles.msgTextUser : styles.msgTextAssistant]}>
        {item.content}
      </Text>
      <Text style={styles.msgTime}>
        {item.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Target Input */}
      <View style={styles.targetBar}>
        <Text style={styles.targetLabel}>对话对象</Text>
        <TextInput
          style={styles.targetInput}
          value={targetName}
          onChangeText={setTargetName}
          placeholder="输入对方名字..."
          placeholderTextColor={Colors.textMuted}
        />
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.msgList}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔮</Text>
            <Text style={styles.emptyText}>输入消息，获取关系分析</Text>
          </View>
        }
      />

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="描述一次互动或对话..."
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || !targetName.trim() || analyzing) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || !targetName.trim() || analyzing}
        >
          <Text style={styles.sendBtnText}>{analyzing ? '⏳' : '↑'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  targetBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.bgSecondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.accentDim,
  },
  targetLabel: { color: Colors.textSecondary, fontSize: 14, marginRight: 8 },
  targetInput: {
    flex: 1,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.sm,
    padding: 8,
    color: Colors.textPrimary,
    fontSize: 14,
  },
  msgList: { padding: Spacing.md, flexGrow: 1 },
  msgBubble: {
    maxWidth: '80%',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: 10,
  },
  msgUser: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.accentPrimary,
  },
  msgAssistant: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.accentDim,
  },
  msgText: { fontSize: 15, lineHeight: 22 },
  msgTextUser: { color: '#fff' },
  msgTextAssistant: { color: Colors.textPrimary },
  msgTime: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'right',
  },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: Colors.textMuted, fontSize: 16 },
  inputBar: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.bgSecondary,
    borderTopWidth: 1,
    borderTopColor: Colors.accentDim,
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.textPrimary,
    fontSize: 16,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});