import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const DURATIONS = [5, 15, 25];
const secondsLeft = (deadline) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

export default function App() {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [deadline, setDeadline] = useState(null);
  const [sessions, setSessions] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (deadline === null) return undefined;

    const update = () => {
      const next = secondsLeft(deadline);
      setRemaining(next);
      if (next === 0) {
        setDeadline(null);
        setFinished(true);
        setSessions((count) => count + 1);
      }
    };

    update();
    const interval = setInterval(update, 250);
    return () => clearInterval(interval);
  }, [deadline]);

  const chooseDuration = (duration) => {
    setDeadline(null);
    setMinutes(duration);
    setRemaining(duration * 60);
    setFinished(false);
  };

  const toggleTimer = () => {
    if (deadline !== null) {
      const next = secondsLeft(deadline);
      setDeadline(null);
      setRemaining(next);
      if (next === 0) {
        setFinished(true);
        setSessions((count) => count + 1);
      }
    } else {
      const next = remaining === 0 ? minutes * 60 : remaining;
      setRemaining(next);
      setFinished(false);
      setDeadline(Date.now() + next * 1000);
    }
  };

  const progress = 1 - remaining / (minutes * 60);
  const plant = finished ? '🌳' : progress >= 0.5 ? '🌿' : '🌱';
  const time = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>PLANT TITA</Text>
        <Text style={styles.title}>Grow through what you do.</Text>
        <Text style={styles.subtitle}>Make a little time to focus, and watch your plant grow.</Text>

        <View style={styles.card}>
          <Text style={styles.plant} accessibilityLabel="Your virtual plant">{plant}</Text>
          <Text style={styles.plantCaption}>
            {finished ? 'Your focus has paid off!' : deadline !== null ? 'Growing with every focused minute' : 'Ready when you are'}
          </Text>
          <Text style={styles.timer} accessibilityLabel={`${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds remaining`}>{time}</Text>
          <View style={styles.track}>
            <View style={[styles.progress, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.label}>FOCUS TIME</Text>
          <View style={styles.durations}>
            {DURATIONS.map((duration) => (
              <Pressable
                key={duration}
                accessibilityRole="button"
                accessibilityLabel={`${duration} minutes`}
                accessibilityState={{ selected: duration === minutes, disabled: deadline !== null }}
                disabled={deadline !== null}
                onPress={() => chooseDuration(duration)}
                style={[styles.duration, duration === minutes && styles.durationSelected]}
              >
                <Text style={[styles.durationText, duration === minutes && styles.durationTextSelected]}>{duration} min</Text>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={toggleTimer} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{deadline !== null ? 'Pause focus' : remaining === 0 ? 'Start again' : remaining < minutes * 60 ? 'Resume focus' : 'Start focus'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => chooseDuration(minutes)} style={styles.resetButton}>
            <Text style={styles.resetText}>Reset timer</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>🌼  {sessions} {sessions === 1 ? 'session' : 'sessions'} completed this visit</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f6f7ef' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 36 },
  brand: { color: '#548064', fontSize: 12, fontWeight: '800', letterSpacing: 3, textAlign: 'center' },
  title: { color: '#253e30', fontSize: 30, fontWeight: '700', textAlign: 'center', marginTop: 12 },
  subtitle: { color: '#718176', fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10, marginBottom: 26 },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 24, alignItems: 'center' },
  plant: { fontSize: 76, marginTop: 4 },
  plantCaption: { color: '#718176', fontSize: 13, marginTop: 8, textAlign: 'center' },
  timer: { color: '#253e30', fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 20 },
  track: { height: 7, backgroundColor: '#eaf0e8', borderRadius: 4, alignSelf: 'stretch', overflow: 'hidden', marginTop: 14 },
  progress: { height: '100%', backgroundColor: '#80ad84', borderRadius: 4 },
  label: { color: '#829286', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginTop: 26, marginBottom: 12 },
  durations: { flexDirection: 'row', gap: 10 },
  duration: { borderRadius: 20, backgroundColor: '#f1f5ef', paddingVertical: 9, paddingHorizontal: 17 },
  durationSelected: { backgroundColor: '#dcebdc' },
  durationText: { color: '#718176', fontWeight: '600' },
  durationTextSelected: { color: '#396545' },
  primaryButton: { backgroundColor: '#4c805a', borderRadius: 16, alignSelf: 'stretch', alignItems: 'center', padding: 16, marginTop: 26 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resetButton: { padding: 12, marginTop: 4 },
  resetText: { color: '#718176', fontWeight: '600' },
  footer: { color: '#718176', textAlign: 'center', marginTop: 24, fontSize: 13 },
});
