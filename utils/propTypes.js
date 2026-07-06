/**
 * Common PropTypes Definitions
 * Shared prop type validation for all components
 * ✅ NEW: Centralized prop validation
 */

import PropTypes from 'prop-types';

/**
 * Patient object shape
 */
export const PatientPropType = PropTypes.shape({
  id: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
  gender: PropTypes.string,
  email: PropTypes.string,
  phone: PropTypes.string,
  complaint: PropTypes.string,
  status: PropTypes.oneOf(['Waiting', 'In Consultation', 'Completed']),
  soapNotes: PropTypes.shape({
    subjective: PropTypes.string,
    objective: PropTypes.string,
    assessment: PropTypes.string,
    plan: PropTypes.string,
  }),
  prescriptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      medicationName: PropTypes.string,
      dosage: PropTypes.string,
      frequency: PropTypes.string,
      duration: PropTypes.string,
      instructions: PropTypes.string,
    })
  ),
  labs: PropTypes.arrayOf(PropTypes.object),
  allergies: PropTypes.arrayOf(PropTypes.string),
  medicalHistory: PropTypes.arrayOf(PropTypes.string),
});

/**
 * Doctor object shape
 */
export const DoctorPropType = PropTypes.shape({
  id: PropTypes.number,
  name: PropTypes.string,
  firstName: PropTypes.string,
  lastName: PropTypes.string,
  specialty: PropTypes.string,
  email: PropTypes.string,
  mobileNumber: PropTypes.string,
  status: PropTypes.string,
});

/**
 * Validation error object shape
 */
export const ValidationErrorPropType = PropTypes.shape({
  field: PropTypes.string,
  message: PropTypes.string,
});

/**
 * Button props
 */
export const ButtonPropTypes = {
  text: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  tone: PropTypes.oneOf(['primary', 'secondary', 'danger', 'ghost']),
  disabled: PropTypes.bool,
  isLoading: PropTypes.bool,
};

/**
 * Text input props
 */
export const TextInputPropTypes = {
  label: PropTypes.string,
  placeholder: PropTypes.string,
  value: PropTypes.string,
  onChangeText: PropTypes.func,
  error: PropTypes.string,
  maxLength: PropTypes.number,
  editable: PropTypes.bool,
  required: PropTypes.bool,
};

/**
 * Card component props
 */
export const CardPropTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  children: PropTypes.node,
  onPress: PropTypes.func,
};

/**
 * Modal props
 */
export const ModalPropTypes = {
  visible: PropTypes.bool.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  isDangerous: PropTypes.bool,
};

/**
 * Loading indicator props
 */
export const LoadingPropTypes = {
  isLoading: PropTypes.bool,
  message: PropTypes.string,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};

/**
 * Error boundary props
 */
export const ErrorBoundaryPropTypes = {
  children: PropTypes.node.isRequired,
  onError: PropTypes.func,
  fallback: PropTypes.node,
};
