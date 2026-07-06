/**
 * OKIEDOC+ Specialist Module — Specialist Schedule Screen
 * Module Author: Lopez (Specialist Workflow)
 *
 * Allows specialists to manage their availability slots and toggle
 * the directBookingsEnabled setting, which controls whether patients
 * can book directly (in addition to referral-driven cases).
 */

import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import ActionButton from '../components/ActionButton';
import FormTextInput from '../components/FormTextInput';
import Header from '../components/Header';
import SectionCard from '../components/SectionCard';

const DAY_OPTIONS = [
  'Monday - Friday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Monday - Wednesday',
  'Thursday - Friday',
  'Saturday',
  'Sunday',
];

const TIME_OPTIONS = [
  'Closed',
  '7:00 AM - 3:00 PM',
  '8:00 AM - 4:00 PM',
  '8:00 AM - 5:00 PM',
  '9:00 AM - 12:00 PM',
  '9:00 AM - 1:00 PM',
  '9:00 AM - 4:00 PM',
  '9:00 AM - 5:00 PM',
  '10:00 AM - 6:00 PM',
  '1:00 PM - 5:00 PM',
  '24 Hours',
];

function makeSlotId() {
  return `slot-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function PickerModal({ visible, title, options, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.pickerBackdrop} onPress={onClose}>
        <View style={styles.pickerPanel} onStartShouldSetResponder={() => true}>
          <Text style={styles.pickerTitle}>{title}</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                activeOpacity={0.82}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
                style={styles.pickerOption}
              >
                <Text style={styles.pickerOptionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={onClose} style={styles.pickerCancel}>
            <Text style={styles.pickerCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

export default function SpecialistScheduleScreen({ specialist, onUpdateSpecialist }) {
  const [availability, setAvailability] = useState(
    specialist.availability || []
  );
  const [directBookings, setDirectBookings] = useState(
    specialist.directBookingsEnabled ?? true
  );
  const [saved, setSaved] = useState(false);

  // Slot being edited
  const [editingSlot, setEditingSlot] = useState(null);
  const [dayPickerVisible, setDayPickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const openAddSlot = () => {
    setEditingSlot({ id: makeSlotId(), day: 'Monday - Friday', hours: '9:00 AM - 5:00 PM', active: true, isNew: true });
  };

  const openEditSlot = (slot) => {
    setEditingSlot({ ...slot, isNew: false });
  };

  const saveSlot = () => {
    if (!editingSlot) return;

    const { isNew, ...slot } = editingSlot;

    if (isNew) {
      setAvailability((prev) => [...prev, slot]);
    } else {
      setAvailability((prev) => prev.map((s) => (s.id === slot.id ? slot : s)));
    }
    setEditingSlot(null);
  };

  const deleteSlot = (slotId) => {
    Alert.alert('Remove Slot', 'Remove this availability slot?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setAvailability((prev) => prev.filter((s) => s.id !== slotId)),
      },
    ]);
  };

  const toggleSlotActive = (slotId) => {
    setAvailability((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, active: !s.active } : s))
    );
  };

  const handleSaveSchedule = () => {
    onUpdateSpecialist({
      availability,
      directBookingsEnabled: directBookings,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    Alert.alert('Schedule Saved', 'Your specialist schedule has been updated.');
  };

  return (
    <View style={styles.screen}>
      <Header doctor={specialist} eyebrow="Specialist Workflow" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Specialist Schedule</Text>
        <Text style={styles.pageSubtitle}>
          Manage your availability and configure whether patients can book consultations directly.
        </Text>

        {/* Direct Bookings Toggle */}
        <SectionCard
          title="Direct Bookings"
          subtitle="Allow patients to book specialist consultations without a GP referral."
        >
          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>
                {directBookings ? 'Enabled' : 'Disabled'}
              </Text>
              <Text style={styles.toggleSubtext}>
                {directBookings
                  ? 'Patients may book your slots directly and via GP referrals.'
                  : 'Accepting referral-driven cases only. Patients cannot book directly.'}
              </Text>
            </View>
            <Switch
              value={directBookings}
              onValueChange={setDirectBookings}
              trackColor={{ false: '#e2e8f0', true: '#bfdbfe' }}
              thumbColor={directBookings ? '#2563eb' : '#94a3b8'}
            />
          </View>

          {directBookings && (
            <View style={styles.bookingActiveBanner}>
              <Text style={styles.bookingActiveBannerText}>
                ✓ Direct bookings are active. Your available slots will appear in the patient portal.
              </Text>
            </View>
          )}
        </SectionCard>

        {/* Availability Slots */}
        <SectionCard
          title="Availability Slots"
          subtitle={`${availability.filter((s) => s.active).length} active slot${availability.filter((s) => s.active).length !== 1 ? 's' : ''}`}
        >
          {availability.length === 0 && (
            <Text style={styles.emptySlots}>
              No availability slots configured. Add a slot to get started.
            </Text>
          )}

          {availability.map((slot) => (
            <View key={slot.id} style={[styles.slotRow, !slot.active && styles.slotRowInactive]}>
              <Switch
                value={slot.active}
                onValueChange={() => toggleSlotActive(slot.id)}
                trackColor={{ false: '#e2e8f0', true: '#bfdbfe' }}
                thumbColor={slot.active ? '#2563eb' : '#94a3b8'}
              />
              <View style={styles.slotInfo}>
                <Text style={[styles.slotDay, !slot.active && styles.slotDayInactive]}>
                  {slot.day}
                </Text>
                <Text style={[styles.slotHours, !slot.active && styles.slotHoursInactive]}>
                  {slot.hours}
                </Text>
              </View>
              <View style={styles.slotActions}>
                <TouchableOpacity
                  onPress={() => openEditSlot(slot)}
                  style={styles.slotEditBtn}
                >
                  <Text style={styles.slotEditBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => deleteSlot(slot.id)}
                  style={styles.slotDeleteBtn}
                >
                  <Text style={styles.slotDeleteBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <ActionButton
            title="+ Add Availability Slot"
            onPress={openAddSlot}
            tone="ghost"
            style={styles.addSlotBtn}
          />
        </SectionCard>

        {/* Save Schedule */}
        <ActionButton
          title={saved ? '✓ Schedule Saved' : 'Save Schedule'}
          onPress={handleSaveSchedule}
          tone={saved ? 'success' : 'primary'}
        />
      </ScrollView>

      {/* Slot Edit Modal */}
      {editingSlot && (
        <Modal visible animationType="slide" transparent={false} onRequestClose={() => setEditingSlot(null)}>
          <View style={styles.editModalScreen}>
            <View style={styles.editModalHeader}>
              <TouchableOpacity onPress={() => setEditingSlot(null)} style={styles.backBtn}>
                <Text style={styles.backBtnText}>← Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.editModalTitle}>
                {editingSlot.isNew ? 'Add Slot' : 'Edit Slot'}
              </Text>
            </View>

            <ScrollView contentContainerStyle={styles.editModalContent}>
              <SectionCard title="Day / Schedule">
                <Text style={styles.fieldLabel}>Day</Text>
                <TouchableOpacity
                  onPress={() => setDayPickerVisible(true)}
                  style={styles.pickerTrigger}
                >
                  <Text style={styles.pickerTriggerText}>{editingSlot.day}</Text>
                  <Text style={styles.pickerTriggerChevron}>▾</Text>
                </TouchableOpacity>

                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Hours</Text>
                <TouchableOpacity
                  onPress={() => setTimePickerVisible(true)}
                  style={styles.pickerTrigger}
                >
                  <Text style={styles.pickerTriggerText}>{editingSlot.hours}</Text>
                  <Text style={styles.pickerTriggerChevron}>▾</Text>
                </TouchableOpacity>

                <View style={[styles.toggleRow, { marginTop: 16 }]}>
                  <Text style={styles.toggleLabel}>Active</Text>
                  <Switch
                    value={editingSlot.active}
                    onValueChange={(val) => setEditingSlot((prev) => ({ ...prev, active: val }))}
                    trackColor={{ false: '#e2e8f0', true: '#bfdbfe' }}
                    thumbColor={editingSlot.active ? '#2563eb' : '#94a3b8'}
                  />
                </View>
              </SectionCard>

              <ActionButton title="Save Slot" onPress={saveSlot} />
            </ScrollView>
          </View>

          <PickerModal
            visible={dayPickerVisible}
            title="Select Day"
            options={DAY_OPTIONS}
            onSelect={(val) => setEditingSlot((prev) => ({ ...prev, day: val }))}
            onClose={() => setDayPickerVisible(false)}
          />

          <PickerModal
            visible={timePickerVisible}
            title="Select Hours"
            options={TIME_OPTIONS}
            onSelect={(val) => setEditingSlot((prev) => ({ ...prev, hours: val }))}
            onClose={() => setTimePickerVisible(false)}
          />
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  pageTitle: {
    color: '#0f172a',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  pageSubtitle: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 18,
  },
  // Direct Bookings
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleLabel: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
  },
  toggleSubtext: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  bookingActiveBanner: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    padding: 10,
    marginTop: 12,
  },
  bookingActiveBannerText: {
    color: '#15803d',
    fontSize: 13,
    fontWeight: '600',
  },
  // Availability Slots
  emptySlots: {
    color: '#94a3b8',
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e6edf5',
    padding: 10,
    marginBottom: 8,
  },
  slotRowInactive: {
    opacity: 0.55,
  },
  slotInfo: {
    flex: 1,
  },
  slotDay: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  slotDayInactive: {
    color: '#94a3b8',
  },
  slotHours: {
    color: '#475569',
    fontSize: 12,
    marginTop: 2,
  },
  slotHoursInactive: {
    color: '#cbd5e1',
  },
  slotActions: {
    flexDirection: 'row',
    gap: 6,
  },
  slotEditBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
  },
  slotEditBtnText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '800',
  },
  slotDeleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  slotDeleteBtnText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '900',
  },
  addSlotBtn: {
    marginTop: 6,
  },
  // Edit Modal
  editModalScreen: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  editModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e6edf5',
  },
  backBtn: {
    paddingVertical: 4,
    paddingRight: 6,
  },
  backBtnText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '800',
  },
  editModalTitle: {
    flex: 1,
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  editModalContent: {
    padding: 18,
    paddingBottom: 32,
  },
  fieldLabel: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  pickerTriggerText: {
    color: '#0f172a',
    fontSize: 14,
  },
  pickerTriggerChevron: {
    color: '#64748b',
    fontSize: 14,
  },
  // Picker Modal
  pickerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  pickerPanel: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 32,
    maxHeight: '65%',
  },
  pickerTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 14,
  },
  pickerOption: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  pickerOptionText: {
    color: '#334155',
    fontSize: 15,
  },
  pickerCancel: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pickerCancelText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '800',
  },
});
