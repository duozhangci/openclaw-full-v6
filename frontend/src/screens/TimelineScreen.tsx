import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';

interface TimelineEvent {
  id: string;
  date: string;
  type: 'interaction' | 'insight' | 'milestone' | 'alert';
  title: string;
  description: string;
  emotion?: string;
}

const MOCK_TIMELINE: TimelineEvent[] = [
  {
    id: '1', date: '今天 14:30', type: 'interaction',
    title: '与小雨聊天',
    description: '讨论了周末计划，情感积极',
    emotion: '😊',
  },
  {
    id: '2', date: '今天 11:00', type: 'alert',
    title: '李总关系预警',
    description: '连续3天未回复消息，建议主动跟进',
  },
  {
    id: '3', date: '昨天', type: 'insight',
    title: '与老张的关系变化',
    description: '近期互动频率上升15%，信任度提高',
  },
  {
    id: '4', date: '3天前', type: 'milestone',
    title: '与小雨认识1周年',
    description: '关系从熟人发展为亲密关系',
  },
  {
    id: '5', date: '1周前', type: 'interaction',
    title: '家庭聚餐',
    description: '与妈妈的互动，情感稳定',
    emotion: '❤️',
  },
];

const TYPE_CONFIG: Record<string, { color: string; icon: string }> = {
  interaction: { color: Colors.info, icon: '💬' },
  insight: { color: Colors.accentPrimary, icon: '🔮' },
  milestone: { color: Colors.success, icon: '🏆' },
  alert: { color: Colors.danger, icon: '⚠️' },
};

export function TimelineScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>时间线</Text>
        <Text style={styles.subtitle}>关系事件与洞察记录</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {MOCK_TIMELINE.map((event, index) => {
          const config = TYPE_CONFIG[event.type];
          return (
            <View key={event.id} style={styles.eventContainer}>
              {/* Timeline line */}
              {index < MOCK_TIMELINE.length - 1 && (
                <View style={[styles.timelineLine, { backgroundColor: config.color + '33' }]} />
              )}

              {/* Event card */}
              <View style={[styles.eventCard, { borderLeftColor: config.color }]}>
                <View style={styles.eventHeader}>
                  <Text style={styles.eventIcon}>{config.icon}</Text>
                  <View style={styles.eventHeaderInfo}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventDate}>{event.date}</Text>
                  </View>
                  {event.emotion && (
                    <Text style={styles.eventEmotion}>{event.emotion}</Text>
                  )}
                </View>
                <Text style={styles.eventDesc}>{event.description}</Text>
              </View>
            </View>
          );
        })}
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
  eventContainer: { position: 'relative', marginBottom: 0 },
  timelineLine: {
    position: 'absolute',
    left: 20,
    top: 50,
    bottom: 0,
    width: 2,
  },
  eventCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: 12,
    borderLeftWidth: 3,
  },
  eventHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  eventIcon: { fontSize: 20 },
  eventHeaderInfo: { flex: 1 },
  eventTitle: { ...Typography.body, color: Colors.textPrimary, fontWeight: '600' },
  eventDate: { ...Typography.small, color: Colors.textMuted, marginTop: 2 },
  eventEmotion: { fontSize: 20 },
  eventDesc: { ...Typography.caption, color: Colors.textSecondary, lineHeight: 18 },
});