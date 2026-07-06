import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

function getMessageLabel(type) {
  if (type === 'doctor') {
    return 'Doctor';
  }

  if (type === 'patient') {
    return 'Patient';
  }

  return 'System';
}

export default function ChatBox({ messages = [], onSend, patient, onComposerFocus, onComposerBlur }) {
  const messagesScrollRef = useRef(null);
  const previousMessageCountRef = useRef(messages.length);
  const shouldScrollToLatestRef = useRef(true);
  const [draft, setDraft] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState('');

  const scrollToLatest = (animated = true) => {
    [0, 80, 180].forEach((delay) => {
      setTimeout(() => {
        messagesScrollRef.current?.scrollToEnd({ animated });
      }, delay);
    });
  };

  useEffect(() => {
    if (messages.length > previousMessageCountRef.current) {
      scrollToLatest(true);
      onComposerFocus?.();
      shouldScrollToLatestRef.current = false;
    }

    previousMessageCountRef.current = messages.length;
  }, [messages.length, onComposerFocus]);

  const sendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed && !pendingAttachment) {
      return;
    }

    const messageText = pendingAttachment
      ? `[Attachment: ${pendingAttachment}]\n${trimmed || 'Please review the attached file.'}`
      : trimmed;

    shouldScrollToLatestRef.current = true;
    onSend(messageText);
    setDraft('');
    setPendingAttachment('');
    scrollToLatest(true);
  };

  const addAttachment = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: '*/*',
      });

      if (!result.canceled) {
        const file = result.assets?.[0];
        setPendingAttachment(file?.name || 'Selected file');
      }
    } catch (error) {
      Alert.alert('Attachment unavailable', 'The file picker could not be opened on this device.');
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.headerTitle}>{patient?.name || 'Patient Chat'}</Text>
          <Text style={styles.headerMeta}>
            {patient?.queueNumber ? `${patient.queueNumber} - ` : ''}{patient?.consultationType || 'Consultation'}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={messagesScrollRef}
        style={[styles.messages, isComposing && styles.messagesComposing]}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onStartShouldSetResponderCapture={() => true}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onContentSizeChange={() => {
          if (shouldScrollToLatestRef.current) {
            scrollToLatest(false);
            shouldScrollToLatestRef.current = false;
          }
        }}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyThread}>
            <Text style={styles.emptyThreadTitle}>No messages yet</Text>
            <Text style={styles.emptyThreadText}>Start the consultation conversation when ready.</Text>
          </View>
        ) : (
          messages.map((message) => {
            const isDoctor = message.type === 'doctor';
            const isSystem = message.type === 'system';

            return (
              <View
                key={message.id}
                style={[
                  styles.messageGroup,
                  isDoctor && styles.doctorGroup,
                  isSystem && styles.systemGroup,
                ]}
              >
                {!isSystem ? (
                  <Text style={[styles.senderLabel, isDoctor && styles.doctorSenderLabel]}>
                    {getMessageLabel(message.type)}
                  </Text>
                ) : null}
                <View
                  style={[
                    styles.message,
                    isDoctor && styles.doctorMessage,
                    isSystem && styles.systemMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isDoctor && styles.doctorMessageText,
                      isSystem && styles.systemText,
                    ]}
                  >
                    {message.text}
                  </Text>
                  <Text style={[styles.time, isDoctor && styles.doctorTime]}>{message.time}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {pendingAttachment ? (
        <View style={styles.attachmentPreview}>
          <Text style={styles.attachmentPreviewText}>Attachment: {pendingAttachment}</Text>
          <TouchableOpacity activeOpacity={0.75} onPress={() => setPendingAttachment('')} style={styles.removeAttachment}>
            <Text style={styles.removeAttachmentText}>Remove</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.inputRow}>
        <TouchableOpacity
          activeOpacity={0.78}
          onPress={addAttachment}
          style={styles.attachButton}
          accessibilityLabel="Add attachment"
        >
          <Text style={styles.attachText}>+</Text>
        </TouchableOpacity>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message patient..."
          placeholderTextColor="#94a3b8"
          maxLength={2000}
          multiline
          onFocus={() => {
            setIsComposing(true);
            onComposerFocus?.();
          }}
          onBlur={() => {
            setIsComposing(false);
            onComposerBlur?.();
          }}
          textAlignVertical="top"
          style={styles.input}
        />
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={sendMessage}
          disabled={!draft.trim() && !pendingAttachment}
          style={[styles.sendButton, !draft.trim() && !pendingAttachment && styles.sendButtonDisabled]}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  header: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#ffffff',
  },
  headerTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  headerMeta: {
    color: '#64748b',
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  messages: {
    flex: 1,
    minHeight: 0,
    backgroundColor: '#ffffff',
  },
  messagesComposing: {
    minHeight: 180,
  },
  messagesContent: {
    flexGrow: 1,
    padding: 14,
    paddingBottom: 18,
  },
  emptyThread: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  emptyThreadTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '900',
  },
  emptyThreadText: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    textAlign: 'center',
  },
  messageGroup: {
    alignSelf: 'flex-start',
    maxWidth: '84%',
    marginBottom: 12,
  },
  doctorGroup: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  systemGroup: {
    alignSelf: 'center',
    maxWidth: '92%',
  },
  message: {
    borderRadius: 3,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  doctorMessage: {
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
  },
  systemMessage: {
    borderRadius: 3,
    backgroundColor: '#eef2f7',
    borderColor: '#e2e8f0',
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  senderLabel: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 4,
  },
  doctorSenderLabel: {
    color: '#1d4ed8',
  },
  messageText: {
    color: '#0f172a',
    fontSize: 13,
    lineHeight: 19,
  },
  doctorMessageText: {
    color: '#1e3a8a',
  },
  systemText: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center',
  },
  time: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 5,
  },
  doctorTime: {
    color: '#64748b',
  },
  attachmentPreview: {
    minHeight: 38,
    borderTopWidth: 1,
    borderTopColor: '#eef2f7',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  attachmentPreviewText: {
    flex: 1,
    color: '#334155',
    fontSize: 12,
    fontWeight: '800',
  },
  removeAttachment: {
    minHeight: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  removeAttachmentText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '900',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eef2f7',
    backgroundColor: '#ffffff',
    padding: 8,
  },
  attachButton: {
    height: 38,
    width: 38,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  attachText: {
    color: '#334155',
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '400',
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 90,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 19,
  },
  sendButton: {
    minWidth: 58,
    minHeight: 38,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#cbd5e1',
  },
  sendText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
});
