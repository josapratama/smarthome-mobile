import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';

type Props = {
  visible: boolean;
  title: string;
  value: string;
  placeholder: string;
  isLoading?: boolean;
  colors: AppColors;
  onChange: (text: string) => void;
  onSubmit: () => void;
  onClose: () => void;
};

export const FormModal = ({
  visible,
  title,
  value,
  placeholder,
  isLoading,
  colors,
  onChange,
  onSubmit,
  onClose,
}: Props) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <View style={styles.overlay}>
      <View style={[styles.sheet, {backgroundColor: colors.card}]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={[styles.title, {color: colors.text}]}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="close" size={22} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.cardBorder,
              color: colors.text,
            },
          ]}
          autoFocus
        />
        <TouchableOpacity
          style={[styles.btn, {backgroundColor: colors.primary}]}
          onPress={onSubmit}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.btnText}>Simpan</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {fontSize: 18, fontWeight: '700'},
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  btn: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});
