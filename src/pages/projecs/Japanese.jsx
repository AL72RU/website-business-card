import { Box, Button, IconButton, ListItemIcon, TextField, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { ArrowBack, SlowMotionVideo, VolumeUp } from '@mui/icons-material';
import React, { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, generateQuestion } from '../../utils/quizGenerator';
import { speakJapanese } from '../../utils/speech';
import { QuizSettings } from '../../objects/QuizSettings';

const STORAGE_KEY = 'japanese_quiz_settings';

export default function Japanese() {
  const [question, setQuestion] = useState(null);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle' | 'correct' | 'wrong'
  const [typedAnswer, setTypedAnswer] = useState('');
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Проверяем, что в сохранённом объекте есть хотя бы один включённый режим
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Failed to load quiz settings from localStorage:', error);
    }
    return DEFAULT_SETTINGS;
  });

  // 2. Автоматически сохраняем настройки при любом изменении чекбоксов
  useEffect(() => {
    try {
      const isDefault =
        Object.keys(settings).length === Object.keys(DEFAULT_SETTINGS).length &&
        Object.entries(DEFAULT_SETTINGS).every(
          ([key, val]) =>
            settings[key]?.input === val.input && settings[key]?.audio === val.audio
        );

      if (isDefault) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      }
    } catch (error) {
      console.warn('Failed to update quiz settings in localStorage:', error);
    }
  }, [settings]);

  useEffect(() => {
    const firstQuestion = generateQuestion(settings);
    setQuestion(firstQuestion);
    if (firstQuestion.isListening) {
      speakJapanese(firstQuestion.audioText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSettingsChange = useCallback((newSettings) => {
    setSettings(newSettings);

    const newConfig = question ? newSettings[question.type] : undefined;
    const needRegenerate =
      !question ||
      !newConfig ||
      (newConfig.input === 'typing' && !question.isTyping) ||
      (newConfig.input === 'buttons' && question.isTyping) ||
      (newConfig.audio === 'audio' && !question.isListening) ||
      (newConfig.audio === 'text' && question.isListening);

    if (needRegenerate) {
      setSelectedIndices([]);
      setTypedAnswer('');
      setStatus('idle');
      const nextQuestion = generateQuestion(newSettings);
      setQuestion(nextQuestion);
      if (nextQuestion.isListening) {
        speakJapanese(nextQuestion.audioText);
      }
    }
  }, [question]);

  const handleResetSettings = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    handleSettingsChange(DEFAULT_SETTINGS);
  }, [handleSettingsChange]);

  const onAddWord = useCallback((index) => {
    if (status !== 'idle') {
      return;
    } // Блокируем изменение после проверки
    setSelectedIndices((prev) => [...prev, index]);
  }, [status]);

  const onRemoveWord = useCallback((positionInAnswer) => {
    if (status !== 'idle') {
      return;
    }
    setSelectedIndices((prev) => prev.filter((_, idx) => idx !== positionInAnswer));
  }, [status]);

  const handleCheck = useCallback(() => {
    if (!question) {
      return;
    }

    if (question.isTyping) {
      const cleanInput = typedAnswer.trim().toLowerCase();
      if (!cleanInput) {
        return;
      }

      const isCorrect = question.correctAnswers.some(
        (ans) => ans.trim().toLowerCase() === cleanInput
      );
      setStatus(isCorrect ? 'correct' : 'wrong');
      return;
    }

    // Обычная проверка для режимов с кнопками
    if (selectedIndices.length === 0) {
      return;
    }
    const userAnswers = selectedIndices.map((idx) => question.options[idx]);
    const isCorrect =
      userAnswers.length === 1 && question.correctAnswers.includes(userAnswers[0]);

    setStatus(isCorrect ? 'correct' : 'wrong');
  }, [question, selectedIndices, typedAnswer]);

  const handleNext = useCallback(() => {
    setSelectedIndices([]);
    setTypedAnswer(''); // Очищаем текстовое поле
    setStatus('idle');
    const nextQuestion = generateQuestion(settings);
    setQuestion(nextQuestion);
    if (nextQuestion.type === 'LISTENING') {
      speakJapanese(nextQuestion.audioText);
    }
  }, [settings]);

  if (!question) {
    return null;
  }

  return (
    <Box flex={4} p={2} minHeight={'calc(100vh - 97px)'}>
      <center>
        <Box sx={{
          display: 'flex',
          maxWidth: '500px',
          width: '100%',
          marginBottom: '20px',
          alignItems: 'center',
          alignContent: 'center',
          justifyContent: 'space-between'
        }}>

          <Link to={'/projects'} sx={{}}>
            <Box sx={{ padding: '15px' }} >
              <ListItemIcon sx={{ minWidth: 0 }}>
                <ArrowBack />
              </ListItemIcon>
            </Box>
          </Link>

          <Typography variant='h5' >
            {'日本語'}
          </Typography>

          <Box sx={{ padding: '15px' }}>
            <QuizSettings
              settings={settings}
              onChange={handleSettingsChange}
              onReset={handleResetSettings}
            />
          </Box>

        </Box>

        {/* Верхний блок с вопросом */}
        <Box sx={{
          display: 'flex',
          maxWidth: '500px',
          width: '100%',
          minHeight: 81,
          alignItems: 'center',
          alignContent: 'center',
          justifyContent: 'space-between'
        }}>
          <TextField
            label={question.label}
            variant='outlined'
            fullWidth
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                readOnly: true,
                inputComponent: 'div',
              },
              htmlInput: {
                children:
                  question.isListening ? (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1.5,
                        pointerEvents: 'auto',
                      }}
                    >
                      {/* Обычная скорость (0.8x) */}
                      <IconButton
                        color='primary'
                        // size='large'
                        onClick={() => speakJapanese(question.audioText, 0.8)}
                        aria-label='Play normal speed'
                        sx={{ p: 0.25 }}
                      >
                        <VolumeUp fontSize='large' />
                      </IconButton>

                      {/* Медленная скорость (0.5x — как черепашка в Duolingo) */}
                      <IconButton
                        color='primary'
                        // size='medium'
                        onClick={() => speakJapanese(question.audioText, 0.3)}
                        aria-label='Play slow speed'
                        sx={{ p: 0.25 }}
                      >
                        <SlowMotionVideo fontSize='medium' />
                      </IconButton>

                      {/* Показываем слово после нажатия Check */}
                      {status !== 'idle' && (
                        <Typography
                          variant='h5'
                          sx={{ fontFamily: '"Noto Sans JP", sans-serif', ml: 1 }}
                        >
                          {question.prompt}
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    question.prompt
                  ),
              },
            }}
            sx={{
              pointerEvents: 'none',
              userSelect: 'none',

              '& .MuiInputBase-input': {
                fontFamily: '"Noto Sans JP", "Roboto", sans-serif',
                fontSize: '1.5rem',
                fontWeight: 500,
                lineHeight: 1.4,
              },
              '& .MuiInputLabel-root': {
                fontFamily: '"Roboto", sans-serif',
                fontSize: '1.4rem',
                transform: 'translate(14px, -11px) scale(0.75)',
              },
              '& .MuiOutlinedInput-notchedOutline legend': {
                fontSize: '1.1rem',
                fontFamily: '"Roboto", sans-serif',
              },
              '& .MuiInputLabel-root.Mui-focused': {
                color: 'text.secondary',
              },
              '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255, 255, 255, 0.23)'
                    : 'rgba(0, 0, 0, 0.23)',
                borderWidth: '1px',
              },
            }}
          />
        </Box>
        <br/>

        {/* Блок Answer */}
        {question.isTyping ? (
          <Box sx={{ maxWidth: '500px', width: '100%', mb: 4 }}>
            <TextField
              label='Answer:'
              variant='outlined'
              fullWidth
              autoFocus
              autoComplete='off'
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => {
                // Проверка по Enter (игнорируем Enter во время выбора иероглифа в японском IME)
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (status === 'idle') {
                    handleCheck();
                  } else {
                    handleNext();
                  }
                }
              }}
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  readOnly: status !== 'idle', // Блокируем ввод после нажатия Check
                },
              }}
              sx={{
                '& .MuiInputBase-input': {
                  fontFamily: '"Noto Sans JP", "Roboto", sans-serif',
                  fontSize: '1.3rem',
                  lineHeight: 1.4,
                },
                '& .MuiInputLabel-root': {
                  fontFamily: '"Roboto", sans-serif',
                  fontSize: '1.4rem',
                  transform: 'translate(14px, -11px) scale(0.75)',
                },
                '& .MuiOutlinedInput-notchedOutline legend': {
                  fontSize: '1.1rem',
                  fontFamily: '"Roboto", sans-serif',
                },
              }}
            />
          </Box>
        ) : (
          <>
            <Box
              component='fieldset'
              sx={{
                maxWidth: '500px',
                width: '100%',
                boxSizing: 'border-box',
                border: '1px solid',
                borderColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(255, 255, 255, 0.23)'
                    : 'rgba(0, 0, 0, 0.23)',
                borderRadius: 1,
                px: 1.75,
                pt: 1,
                pb: 1.5,
                m: 0,
                minHeight: 81,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1,
                textAlign: 'left',
              }}
            >
              <Typography
                component='legend'
                sx={{
                  px: 0.75,
                  ml: -0.5,
                  color: 'text.secondary',
                  fontFamily: '"Roboto", sans-serif',
                  fontSize: '1.05rem',
                  lineHeight: 1,
                  userSelect: 'none',
                }}
              >
                {'Answer:'}
              </Typography>

              {selectedIndices.map((wordIndex, positionInAnswer) => (
                <Button
                  key={`${wordIndex}-${positionInAnswer}`}
                  variant='outlined'
                  onClick={() => onRemoveWord(positionInAnswer)}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                    borderBottomWidth: 3,
                    fontFamily: '"Noto Sans JP", "Roboto", sans-serif',
                    fontSize: '1.1rem',
                    px: 1.5,
                    py: 0.5,
                    '&:hover': {
                      borderBottomWidth: 3,
                    },
                  }}
                >
                  {question.options[wordIndex]}
                </Button>
              ))}
            </Box>
            <br/>

            {/* Банк вариантов ответа */}
            <Box
              sx={{
                maxWidth: '400px',
                width: '100%',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 1,
                mb: 4,
              }}
            >
              {question.options.map((word, index) => {
                const isSelected = selectedIndices.includes(index);

                return (
                  <Button
                    key={index}
                    variant='contained'
                    onClick={() => onAddWord(index)}
                    disabled={isSelected}
                    sx={{
                      textTransform: 'none', // Чтобы русский текст и ромадзи не писались КАПСОМ
                      fontFamily: '"Noto Sans JP", "Roboto", sans-serif',
                      fontSize: '1.1rem',
                      visibility: isSelected ? 'hidden' : 'visible',
                      pointerEvents: isSelected ? 'none' : 'auto',
                    }}
                  >
                    {word}
                  </Button>
                );
              })}
            </Box>
          </>
        )}
        <br/>

        {/* Кнопка проверки / перехода дальше */}
        <Box sx={{ maxWidth: '500px', width: '100%' }}>
          {status === 'idle' ? (
            <Button
              variant='contained'
              color='primary'
              fullWidth
              size='large'
              disabled={
                question.isTyping
                  ? typedAnswer.trim().length === 0
                  : selectedIndices.length === 0
              }
              onClick={handleCheck}
            >
              {'Check'}
            </Button>
          ) : (
            <Box sx={{ textAlign: 'center' }}>
              <Button
                variant='contained'
                color={status === 'correct' ? 'success' : 'error'}
                fullWidth
                size='large'
                onClick={handleNext}
              >
                {'Next'}
              </Button>
              <Typography
                variant='h6'
                sx={{
                  mt: 1.5,
                  color: status === 'correct' ? 'success.main' : 'error.main',
                }}
              >
                {status === 'correct'
                  ? 'Correct!'
                  : `Incorrect. Correct answer: ${question.correctAnswers
                    .map((ans) => `"${ans}"`)
                    .join(' / ')}`}
              </Typography>
            </Box>
          )}
        </Box>
      </center>
    </Box>
  );
}
