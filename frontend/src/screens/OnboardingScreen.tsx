import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../theme/colors';
import { usePersona } from '../hooks/usePersona';

const TRAITS = [
  '外向', '内向', '理性', '感性', '果断', '犹豫',
  '乐观', '悲观', '独立', '依赖', '细腻', '粗犷',
];

export function OnboardingScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('');
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const { buildPersona, loading } = usePersona('user_001');

  const toggleTrait = (trait: string) => {
    setSelectedTraits(prev =>
      prev.includes(trait) ? prev.filter(t => t !== trait) : [...prev, trait]
    );
  };

  const handleComplete = async () => {
    const result = await buildPersona({
      name: name,
      birth_date: birthDate,
      gender: gender,
      traits: selectedTraits,
    });

    if (result) {
      navigation.replace('Main');
    } else {
      Alert.alert('创建失败', '请稍后重试');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Progress dots */}
        <View style={styles.progress}>
          {[0, 1, 2].map(i => (
            <View
              key={i}
              style={[
                styles.dot,
                i <= step ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.step}>
            <Text style={styles.title}>欢迎来到 OpenClaw</Text>
            <Text style={styles.subtitle}>关系智能助手，理解你的人际世界</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>你的名字</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="输入名字..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>出生日期</Text>
              <TextInput
                style={styles.input}
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>性别</Text>
              <View style={styles.genderRow}>
                {['男', '女', '其他'].map(g => (
                  <TouchableOpacity
                    key={g}
                    style={[
                      styles.genderBtn,
                      gender === g && styles.genderBtnActive,
                    ]}
                    onPress={() => setGender(g)}
                  >
                    <Text
                      style={[
                        styles.genderText,
                        gender === g && styles.genderTextActive,
                      ]}
                    >
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.btn, !name && styles.btnDisabled]}
              onPress={() => setStep(1)}
              disabled={!name}
            >
              <Text style={styles.btnText}>下一步</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 && (
          <View style={styles.step}>
            <Text style={styles.title}>选择你的特质</Text>
            <Text style={styles.subtitle}>至少选择 3 个最符合你的描述</Text>

            <View style={styles.traitsGrid}>
              {TRAITS.map(trait => (
                <TouchableOpacity
                  key={trait}
                  style={[
                    styles.traitChip,
                    selectedTraits.includes(trait) && styles.traitChipActive,
                  ]}
                  onPress={() => toggleTrait(trait)}
                >
                  <Text
                    style={[
                      styles.traitText,
                      selectedTraits.includes(trait) && styles.traitTextActive,
                    ]}
                  >
                    {trait}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.stepNav}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setStep(0)}>
                <Text style={styles.btnSecondaryText}>上一步</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btn,
                  selectedTraits.length < 3 && styles.btnDisabled,
                ]}
                onPress={() => setStep(2)}
                disabled={selectedTraits.length < 3}
              >
                <Text style={styles.btnText}>下一步</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.step}>
            <Text style={styles.title}>准备好了！</Text>
            <Text style={styles.subtitle}>
              我们将基于你的信息构建专属人设档案，帮你理解和管理人际关系
            </Text>

            <View style={styles.summary}>
              <Text style={styles.summaryName}>{name}</Text>
              <Text style={styles.summaryInfo}>
                {birthDate} · {gender}
              </Text>
              <View style={styles.summaryTraits}>
                {selectedTraits.map(t => (
                  <View key={t} style={styles.summaryTrait}>
                    <Text style={styles.summaryTraitText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.stepNav}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setStep(1)}>
                <Text style={styles.btnSecondaryText}>上一步</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btn}
                onPress={handleComplete}
                disabled={loading}
              >
                <Text style={styles.btnText}>
                  {loading ? '构建中...' : '开始使用'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  scroll: { flexGrow: 1, padding: Spacing.lg },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 32 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotActive: { backgroundColor: Colors.accentPrimary },
  dotInactive: { backgroundColor: Colors.bgInput },
  step: { flex: 1 },
  title: { ...Typography.h1, color: Colors.textPrimary, marginBottom: 8 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginBottom: 24 },
  inputGroup: { marginBottom: Spacing.md },
  label: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 6 },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  genderRow: { flexDirection: 'row', gap: 12 },
  genderBtn: {
    flex: 1,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  genderBtnActive: { backgroundColor: Colors.accentPrimary },
  genderText: { color: Colors.textSecondary, fontSize: 16 },
  genderTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  traitsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  traitChip: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  traitChipActive: { backgroundColor: Colors.accentPrimary },
  traitText: { color: Colors.textSecondary, fontSize: 14 },
  traitTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  summary: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: 24,
  },
  summaryName: { ...Typography.h2, color: Colors.textPrimary },
  summaryInfo: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 12 },
  summaryTraits: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  summaryTrait: {
    backgroundColor: Colors.accentDim,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  summaryTraitText: { color: Colors.accentGlow, fontSize: 13 },
  stepNav: { flexDirection: 'row', gap: 12, marginTop: 'auto' },
  btn: {
    flex: 1,
    backgroundColor: Colors.accentPrimary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 16 },
  btnSecondary: {
    flex: 1,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  btnSecondaryText: { color: Colors.textSecondary, fontSize: 16 },
});