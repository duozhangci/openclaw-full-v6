import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';

interface ProfileScreenProps {
  navigation?: any;
}

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>人设档案</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>王</Text>
          </View>
          <Text style={styles.name}>王爷</Text>
          <Text style={styles.info}>水瓶座 · 独立型 · 外向</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>回避型</Text>
            <Text style={styles.statLabel}>依恋风格</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>理性</Text>
            <Text style={styles.statLabel}>决策偏好</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>高</Text>
            <Text style={styles.statLabel}>风险容忍</Text>
          </View>
        </View>

        {/* Behavior Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>行为画像</Text>
          {[
            { label: '主动性', value: 0.7 },
            { label: '情绪反应', value: 0.4 },
            { label: '社交频率', value: 0.8 },
            { label: '冲突回避', value: 0.6 },
            { label: '信任开放度', value: 0.5 },
          ].map(item => (
            <View key={item.label} style={styles.barRow}>
              <Text style={styles.barLabel}>{item.label}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${item.value * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.barValue}>{Math.round(item.value * 100)}</Text>
            </View>
          ))}
        </View>

        {/* Traits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>核心特质</Text>
          <View style={styles.traitsGrid}>
            {['外向', '理性', '独立', '果断', '乐观', '细腻'].map(trait => (
              <View key={trait} style={styles.traitChip}>
                <Text style={styles.traitText}>{trait}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionText}>编辑人设</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]}>
          <Text style={[styles.actionText, styles.actionTextDanger]}>重置档案</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: { padding: Spacing.lg, paddingBottom: 0 },
  title: { ...Typography.h1, color: Colors.textPrimary },
  scroll: { padding: Spacing.lg },
  avatarSection: { alignItems: 'center', marginBottom: Spacing.xl },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.accentPrimary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  name: { ...Typography.h2, color: Colors.textPrimary },
  info: { ...Typography.caption, color: Colors.textSecondary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: Spacing.xl },
  statItem: {
    flex: 1, backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center',
  },
  statValue: { ...Typography.body, color: Colors.accentGlow, fontWeight: '600' },
  statLabel: { ...Typography.small, color: Colors.textSecondary, marginTop: 4 },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { ...Typography.h3, color: Colors.textPrimary, marginBottom: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  barLabel: { ...Typography.caption, color: Colors.textSecondary, width: 70 },
  barTrack: { flex: 1, height: 6, backgroundColor: Colors.bgInput, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: Colors.accentPrimary, borderRadius: 3 },
  barValue: { ...Typography.small, color: Colors.textMuted, width: 30, textAlign: 'right' },
  traitsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  traitChip: {
    backgroundColor: Colors.accentDim, borderRadius: BorderRadius.full,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  traitText: { color: Colors.accentGlow, fontSize: 13 },
  actionBtn: {
    backgroundColor: Colors.bgCard, borderRadius: BorderRadius.md,
    padding: Spacing.md, alignItems: 'center', marginBottom: 10,
  },
  actionBtnDanger: { borderWidth: 1, borderColor: Colors.danger + '44' },
  actionText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 16 },
  actionTextDanger: { color: Colors.danger },
});