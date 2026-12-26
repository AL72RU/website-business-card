import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  Divider,
  FormControlLabel,
  FormGroup,
  IconButton,
  Popover,
  Typography,
} from '@mui/material';
import { RestartAlt, Settings } from '@mui/icons-material';
import { DEFAULT_SETTINGS, QUESTION_TYPES } from '../utils/quizGenerator';

const INPUT_LABELS = {
  buttons: 'Buttons only',
  random: 'Random (buttons / typing)',
  typing: 'Typing only',
};

const NEXT_INPUT = {
  buttons: 'random',
  random: 'typing',
  typing: 'buttons',
};

const AUDIO_LABELS = {
  text: 'Text only',
  random: 'Random (text / audio)',
  audio: 'Audio only',
};

const NEXT_AUDIO = {
  text: 'random',
  random: 'audio',
  audio: 'text',
};

export function QuizSettings({ settings = {}, onChange, onReset }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const enabledKeys = Object.keys(settings);

  const isDefault =
    enabledKeys.length === Object.keys(DEFAULT_SETTINGS).length &&
    Object.entries(DEFAULT_SETTINGS).every(
      ([key, val]) =>
        settings[key]?.input === val.input && settings[key]?.audio === val.audio
    );

  const handleToggleType = (typeId) => {
    const isEnabled = Boolean(settings[typeId]);
    if (isEnabled && enabledKeys.length === 1) {
      return;
    }

    const updated = { ...settings };
    if (isEnabled) {
      delete updated[typeId];
    } else {
      updated[typeId] = { input: 'buttons', audio: 'text' };
    }

    onChange(updated);
  };

  const handleCycleInput = (typeId) => {
    const current = settings[typeId] || { input: 'buttons', audio: 'text' };
    onChange({
      ...settings,
      [typeId]: { ...current, input: NEXT_INPUT[current.input] },
    });
  };

  const handleCycleAudio = (typeId) => {
    const current = settings[typeId] || { input: 'buttons', audio: 'text' };
    onChange({
      ...settings,
      [typeId]: { ...current, audio: NEXT_AUDIO[current.audio] },
    });
  };

  const handleResetClick = () => {
    onReset?.();
    setAnchorEl(null);
  };

  return (
    <>
      <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} aria-label='Quiz settings'>
        <Settings />
      </IconButton>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { p: 2, minWidth: 270, borderRadius: 2 },
          },
        }}
      >
        <Typography variant='subtitle2' sx={{ mb: 1, color: 'text.secondary' }}>
          Question types & modes
        </Typography>

        <FormGroup>
          {QUESTION_TYPES.map((type) => {
            const config = settings[type.id];
            const isEnabled = Boolean(config);
            const isLastEnabled = isEnabled && enabledKeys.length === 1;

            const inputMode = config?.input || 'buttons';
            const audioMode = config?.audio || 'text';

            return (
              <Box key={type.id} sx={{ mb: 0.75 }}>
                {/* Основной чекбокс типа вопроса */}
                <FormControlLabel
                  control={
                    <Checkbox
                      size='small'
                      checked={isEnabled}
                      disabled={isLastEnabled}
                      onChange={() => handleToggleType(type.id)}
                    />
                  }
                  label={type.label}
                  sx={{ userSelect: 'none' }}
                />

                {/* Вложенные настройки режима */}
                <Collapse in={isEnabled} unmountOnExit>
                  <Box sx={{ pl: 3.5, mt: -0.5, display: 'flex', flexDirection: 'column' }}>
                    {/* 1. Чекбокс способа ввода ответа */}
                    <FormControlLabel
                      control={
                        <Checkbox
                          size='small'
                          color='secondary'
                          checked={inputMode === 'typing'}
                          indeterminate={inputMode === 'random'}
                          onChange={() => handleCycleInput(type.id)}
                          sx={{ py: 0.25 }}
                        />
                      }
                      label={
                        <Typography variant='caption' color='text.secondary'>
                          {INPUT_LABELS[inputMode]}
                        </Typography>
                      }
                      sx={{ userSelect: 'none' }}
                    />

                    {/* 2. Чекбокс режима аудирования */}
                    <FormControlLabel
                      control={
                        <Checkbox
                          size='small'
                          color='info'
                          checked={audioMode === 'audio'}
                          indeterminate={audioMode === 'random'}
                          onChange={() => handleCycleAudio(type.id)}
                          sx={{ py: 0.25 }}
                        />
                      }
                      label={
                        <Typography variant='caption' color='text.secondary'>
                          {AUDIO_LABELS[audioMode]}
                        </Typography>
                      }
                      sx={{ userSelect: 'none' }}
                    />
                  </Box>
                </Collapse>
              </Box>
            );
          })}
        </FormGroup>

        <Divider sx={{ my: 1.5 }} />

        <Button
          size='small'
          color='error'
          fullWidth
          startIcon={<RestartAlt />}
          disabled={isDefault}
          onClick={handleResetClick}
          sx={{ textTransform: 'none' }}
        >
          Reset settings
        </Button>
      </Popover>
    </>
  );
}
