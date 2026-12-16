import { StyleSheet } from 'react-native';
import colors from '@/styles/colors';

export const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  pickerOpenContainer: {
    zIndex: 1000,
    elevation: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: colors.black,
    fontFamily: 'Lato',
  },
  requiredText: {
    color: colors.missingRed,
    fontSize: 14,
    fontFamily: 'Lato',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.white,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    fontSize: 14,
    backgroundColor: 'white',
    fontFamily: 'Lato',
  },
  placeholderText: {
    color: colors.filterGray,
  },
  dropdownInputOpen: {
    borderColor: colors.primaryGreen,
  },
  dropdownContainer: {
    borderColor: colors.lightBg,
    borderRadius: 8,
  },
  dropdownText: {
    fontSize: 14,
    color: colors.black,
    fontFamily: 'Lato',
  },
  focusBorder: {
    borderColor: colors.primaryGreen,
  },
  errorBorder: {
    borderColor: colors.missingRed,
  },
  errorText: {
    color: colors.missingRed,
    fontSize: 12,
    fontFamily: 'Lato',
    marginTop: 6,
  },
  selectedItemContainer: {
    backgroundColor: colors.profileBg,
  },
  selectedItemLabel: {
    color: colors.black,
    fontFamily: 'Lato',
    fontSize: 14,
    fontWeight: '500',
  },
});
