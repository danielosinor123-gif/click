import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { Brand } from '@/constants/brand';
import { createTopic } from '@/lib/api/topics';

export default function CreateTopicScreen() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  async function handlePublish() {
    if (!user) return;

    if (!title.trim() || !content.trim()) {
      Alert.alert('Missing fields', 'Add a title and body for your source topic.');
      return;
    }

    setLoading(true);
    try {
      const topic = await createTopic({
        title,
        content,
        authorId: user.id,
      });
      setTitle('');
      setContent('');
      router.push({ pathname: '/topic/[id]', params: { id: topic.id } });
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not create topic.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.hint}>
          Post a news story, opinion, or discussion. Others will remix it in new voices and
          perspectives.
        </Text>
        <Input label="Title" value={title} onChangeText={setTitle} placeholder="What's the topic?" />
        <View style={styles.field}>
          <Text style={styles.label}>Body</Text>
          <TextInput
            style={styles.textArea}
            value={content}
            onChangeText={setContent}
            placeholder="Paste or write the source content..."
            placeholderTextColor={Brand.gray}
            multiline
            textAlignVertical="top"
          />
        </View>
        <Button label="Publish source topic" onPress={handlePublish} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scroll: {
    padding: 16,
    gap: 16,
  },
  hint: {
    fontSize: 14,
    lineHeight: 20,
    color: Brand.gray,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.black,
  },
  textArea: {
    minHeight: 200,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: Brand.black,
    backgroundColor: Brand.white,
  },
});
