import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';

interface Insight {
  id: string;
  category: string;
  title: string;
  description: string;
  value: number;
  maxValue: number;
  color: string;
}

const MOCK_INSIGHTS: Insight[] = [
  {
    id: '1', category: '情感连接', title: '与小雨的亲密程度',
    description: '基于近期互动频率和情感强度分析', value: 82, maxValue: 100, color: Colors.romantic,
  },
  {
    id: '2', category: '信任指标', title: '与老张的信任度',
    description: '基于一致性、开放度、可靠性评估', value: 65, maxValue: 100, color: Colors.friend,
  },
  {
    id: '3', category: '沟通质量', title: '与李总的沟通效率',
    description: '响应时间、清晰度、主动性评分', value: 38, maxValue: 100, color: Colors.colleague,
  },
  {
    id: '4', category: '情感稳定', title: '与妈妈的情感稳定性',
    description: '情绪波动幅度、冲突频率、和解速度', value: 91, maxValue: 100, color: Colors.family,
  },
];

const TIPS = [
  { emoji: '💡', text: '与李总的沟通效率偏低，建议减少被动等待，尝试更直接的沟通方式' },
  { emoji: '🎯', text: '与小雨的关系处于上升期，是表达深层感受的好时机' },
  { emoji: '⚠️', text: '与老张的信任度在下降，需要注意承诺的兑现' },
];

export function InsightsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>关系洞察</Text>
        <Text style={styles.subtitle}>基于人设和行为模式的深度分析</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewTitle}>整体关系健康度</Text>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewValue}>72</Text>
              <Text style={styles.overviewLabel}>综合分数</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={[styles.overviewValue, { color: Colors.success }]}>↑ 5%</Text>
              <Text style={styles.overviewLabel}>较上周</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewValue}>4</Text>
              <Text style={styles.overviewLabel}>活跃关系</Text>
            </View>
          </View>
        </View>

        {/* Insight Cards */}
        <Text style={styles.sectionTitle}>详细分析</Text>
        {MOCK_INSIGHTS.map(insight => (
          <View key={insight.id} style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <View>
                <Text style={styles.insightCategory}>{insight.category}</Text>
                <Text style={styles.insightTitle}>{insight.title}</Text>
              </View>
              <Text style={[styles.insightValue, { color: insight.color }]}>
                {insight.value}%
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${(insight.value / insight.maxValue) * 100}%`,
                    backgroundColor: insight.color,
                  },
                ]}
              />
            </View>

            <Text style={styles.insightDesc}>{insight.description}</Text>
          </View>
        ))}

        {/* Tips */}
        <Text style={styles.sectionTitle}>建议</Text>
        {TIPS.map((tip, i) => (
          <View key={i} style={styles.tipCard}>
            <Text style={styles.tipEmoji}>{tip.emoji}</Text>
            <Text style={styles.tipText}>{tip.text}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: { padding: Spacing.lg, paddingBottom: 0 },
  title: { ...Typography.h1, color: Colors.textPrimary },
  subtitle: { ...Typography.caption, color: Colors.textSecondary, marginTop: 4 },
  scroll: { padding: Spacing.lg },
  overviewCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  overviewTitle: { ...Typography.h3, color: Colors.textPrimary, marginBottom: 12 },
  overviewRow: { flexDirection: 'row', justifyContent: 'space-around' },
  overviewItem: { alignItems: 'center' },
  overviewValue: { ...Typography.h2, color: Colors.accentGlow },
  overviewLabel: { ...Typography.small, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { ...Typography.h3, color: Colors.textPrimary, marginBottom: 12, marginTop: 8 },
  insightCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: 10,
  },
  insightHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  insightCategory: { ...Typography.small, color: Colors.textMuted },
  insightTitle: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
  insightValue: { ...Typography.h2 },
  progressBar: {
    height: 6,
    backgroundColor: Colors.bgInput,
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  insightDesc: { ...Typography.caption, color: Colors.textSecondary, lineHeight: 18 },
  tipCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  tipEmoji: { fontSize: 18 },
  tipText: { ...Typography.caption, color: Colors.textSecondary, flex: 1, lineHeight: 18 },
});