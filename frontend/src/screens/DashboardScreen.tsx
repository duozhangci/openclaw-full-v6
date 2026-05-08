import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';

interface Relationship {
  id: string;
  name: string;
  type: string;
  emoji: string;
  riskLevel: string;
  lastInteraction: string;
}

const MOCK_RELATIONSHIPS: Relationship[] = [
  { id: '1', name: '小雨', type: 'romantic', emoji: '💕', riskLevel: 'low', lastInteraction: '2分钟前' },
  { id: '2', name: '老张', type: 'friend', emoji: '🤝', riskLevel: 'medium', lastInteraction: '3小时前' },
  { id: '3', name: '妈妈', type: 'family', emoji: '🏠', riskLevel: 'low', lastInteraction: '昨天' },
  { id: '4', name: '李总', type: 'colleague', emoji: '💼', riskLevel: 'high', lastInteraction: '5小时前' },
];

const TYPE_COLORS: Record<string, string> = {
  romantic: Colors.romantic,
  family: Colors.family,
  friend: Colors.friend,
  colleague: Colors.colleague,
  acquaintance: Colors.acquaintance,
};

export function DashboardScreen({ navigation }: any) {
  const [relationships, setRelationships] = useState(MOCK_RELATIONSHIPS);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: fetch from API
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accentGlow} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>你好，王爷 👋</Text>
          <Text style={styles.subtitle}>今日关系洞察</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>4</Text>
            <Text style={styles.statLabel}>活跃关系</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>1</Text>
            <Text style={styles.statLabel}>需要关注</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>本周互动</Text>
          </View>
        </View>

        {/* Relationship Cards */}
        <Text style={styles.sectionTitle}>关系概览</Text>
        {relationships.map(rel => (
          <TouchableOpacity
            key={rel.id}
            style={styles.relCard}
            onPress={() => navigation.navigate('Chat', { target: rel.name })}
          >
            <View style={styles.relLeft}>
              <Text style={styles.relEmoji}>{rel.emoji}</Text>
              <View style={styles.relInfo}>
                <Text style={styles.relName}>{rel.name}</Text>
                <Text style={styles.relType}>
                  {rel.type === 'romantic' ? '恋人' :
                   rel.type === 'friend' ? '朋友' :
                   rel.type === 'family' ? '家人' :
                   rel.type === 'colleague' ? '同事' : '熟人'}
                </Text>
              </View>
            </View>
            <View style={styles.relRight}>
              <View style={[styles.riskBadge, { backgroundColor: rel.riskLevel === 'low' ? Colors.success + '33' : rel.riskLevel === 'medium' ? Colors.warning + '33' : Colors.danger + '33' }]}>
                <Text style={[styles.riskText, { color: rel.riskLevel === 'low' ? Colors.success : rel.riskLevel === 'medium' ? Colors.warning : Colors.danger }]}>
                  {rel.riskLevel === 'low' ? '稳定' : rel.riskLevel === 'medium' ? '注意' : '预警'}
                </Text>
              </View>
              <Text style={styles.relTime}>{rel.lastInteraction}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>快捷操作</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Chat')}>
            <Text style={styles.actionEmoji}>💬</Text>
            <Text style={styles.actionText}>分析消息</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Insights')}>
            <Text style={styles.actionEmoji}>🔮</Text>
            <Text style={styles.actionText}>关系洞察</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Timeline')}>
            <Text style={styles.actionEmoji}>📅</Text>
            <Text style={styles.actionText}>时间线</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  scroll: { padding: Spacing.lg },
  header: { marginBottom: Spacing.lg },
  greeting: { ...Typography.h1, color: Colors.textPrimary },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: Spacing.lg },
  statCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  statNumber: { ...Typography.h2, color: Colors.accentGlow },
  statLabel: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { ...Typography.h3, color: Colors.textPrimary, marginBottom: 12 },
  relCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  relLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  relEmoji: { fontSize: 28 },
  relInfo: {},
  relName: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
  relType: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  relRight: { alignItems: 'flex-end', gap: 4 },
  riskBadge: { borderRadius: BorderRadius.full, paddingHorizontal: 10, paddingVertical: 3 },
  riskText: { fontSize: 12, fontWeight: '600' },
  relTime: { ...Typography.small, color: Colors.textMuted },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  actionEmoji: { fontSize: 32, marginBottom: 8 },
  actionText: { ...Typography.caption, color: Colors.textSecondary },
});