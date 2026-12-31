import { useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Notice } from '../components/Notice';
import { useAppData } from '../context/appData';
import {
  BUDGET_LABELS,
  DESIGN_LABELS,
  PRIORITY_LABELS,
  USAGE_LABELS,
  questions,
} from '../data/questionnaire';
import { hasCompleteAnswers } from '../features/recommendation/engine';
import { usePageTitle } from '../hooks/usePageTitle';
import type {
  BudgetBand,
  DesignPreference,
  Priority,
  Usage,
} from '../types/product';

export function RecommendationPage() {
  usePageTitle('Recommendation');
  const navigate = useNavigate();
  const {
    answers,
    updateAnswers,
    resetQuestionnaire,
    questionnaireStep,
    setQuestionnaireStep,
  } = useAppData();
  const [error, setError] = useState<string | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const step = Math.min(Math.max(questionnaireStep, 0), questions.length - 1);
  const question = questions[step];

  const hasAnyAnswer =
    answers.budget !== null ||
    answers.design !== null ||
    answers.usage.length > 0 ||
    answers.priorities.length > 0;

  function getSelectedValues(): string[] {
    switch (question.id) {
      case 'budget':
        return answers.budget ? [answers.budget] : [];
      case 'design':
        return answers.design ? [answers.design] : [];
      case 'usage':
        return answers.usage;
      case 'priorities':
        return answers.priorities;
    }
  }

  function validateStep(index: number): string | null {
    const current = questions[index];
    switch (current.id) {
      case 'budget':
        return answers.budget ? null : 'Choose one budget option before continuing.';
      case 'design':
        return answers.design ? null : 'Choose a bottle design before continuing.';
      case 'usage':
        return answers.usage.length > 0
          ? null
          : 'Select at least one way you plan to use the bottle.';
      case 'priorities':
        return answers.priorities.length > 0
          ? null
          : 'Select at least one priority.';
    }
  }

  function handleSelect(value: string) {
    setError(null);
    if (question.id === 'budget') {
      updateAnswers({ budget: value as BudgetBand });
      return;
    }
    if (question.id === 'design') {
      updateAnswers({ design: value as DesignPreference });
      return;
    }
    if (question.id === 'usage') {
      const nextValue = value as Usage;
      const nextUsage = answers.usage.includes(nextValue)
        ? answers.usage.filter((item) => item !== nextValue)
        : [...answers.usage, nextValue];
      updateAnswers({ usage: nextUsage });
      return;
    }
    const nextValue = value as Priority;
    const nextPriorities = answers.priorities.includes(nextValue)
      ? answers.priorities.filter((item) => item !== nextValue)
      : [...answers.priorities, nextValue];
    updateAnswers({ priorities: nextPriorities });
  }

  function handleNext() {
    const validationMessage = validateStep(step);
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    if (step < questions.length - 1) {
      setError(null);
      setQuestionnaireStep(step + 1);
      return;
    }

    if (hasCompleteAnswers(answers)) {
      setError(null);
      navigate('/result');
    } else {
      setError('Please complete all four questions before viewing your result.');
    }
  }

  function handlePrevious() {
    setError(null);
    if (step === 0) {
      navigate('/');
      return;
    }
    setQuestionnaireStep(step - 1);
  }

  function handleReset() {
    const confirmed = window.confirm(
      'Reset all questionnaire answers and progress? Favorites and comparison items are not affected.',
    );
    if (!confirmed) return;
    resetQuestionnaire();
    setError(null);
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const total = question.options.length;
    if (total === 0) return;

    const target = event.target as HTMLElement;
    const currentIndex = Number(target.dataset.index ?? '0');
    let nextIndex = currentIndex;

    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = total - 1;
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % total;
    } else {
      nextIndex = (currentIndex - 1 + total) % total;
    }

    event.preventDefault();
    if (question.type === 'single') {
      handleSelect(question.options[nextIndex].value);
    }
    optionRefs.current[nextIndex]?.focus();
  }

  const selectedValues = getSelectedValues();
  const isMulti = question.type === 'multi';
  const isDesignQuestion = question.id === 'design';

  return (
    <div className="page questionnaire-page">
      <div className="container container--narrow">
        <div className="questionnaire-top">
          <button
            className="icon-button"
            type="button"
            onClick={() => navigate('/')}
            aria-label="Back to home"
          >
            <ArrowLeft size={21} aria-hidden="true" />
          </button>
          <div className="questionnaire-top__title">
            <span className="eyebrow">AI Recommendation</span>
            <h1>AI Smart Recommendation</h1>
          </div>
          <span className="icon-tile icon-tile--accent" aria-hidden="true">
            <Sparkles size={21} />
          </span>
        </div>

        <div className="question-progress" aria-label="Questionnaire progress">
          <div className="question-progress__meta">
            <span className="pill-badge pill-badge--soft">
              Question {step + 1} of {questions.length}
            </span>
            <span>Complete all four to see your recommendation.</span>
          </div>
          <div className="question-progress__track" aria-hidden="true">
            {questions.map((item, index) => (
              <span
                key={item.id}
                className={`question-progress__segment${
                  index < step
                    ? ' is-complete'
                    : index === step
                      ? ' is-current'
                      : ''
                }`}
              />
            ))}
          </div>
          <p className="question-progress__saved">
            <Save size={14} aria-hidden="true" />
            Progress and answers save automatically on this device. Refresh or
            come back later to resume.
          </p>
        </div>

        <div className="question-layout">
          <section className="question-card panel" aria-labelledby="question-title">
            <div className="question-card__top">
              <span className="question-card__count">
                Question {step + 1} of {questions.length}
              </span>
              <span className="question-card__number" aria-hidden="true">
                {question.step}
              </span>
            </div>

            <h2 id="question-title">{question.title}</h2>
            <p className="question-card__helper">{question.helper}</p>

            {error ? (
              <div className="form-error" role="alert">
                {error}
              </div>
            ) : null}

            <div
              className={`option-grid${isDesignQuestion ? ' option-grid--design' : ''}`}
              role={isMulti ? 'group' : 'radiogroup'}
              aria-labelledby="question-title"
              onKeyDown={handleOptionKeyDown}
            >
              {question.options.map((option, index) => {
                const isSelected = selectedValues.includes(option.value);
                const tabIndex = isMulti
                  ? 0
                  : isSelected || (selectedValues.length === 0 && index === 0)
                    ? 0
                    : -1;
                return (
                  <button
                    key={option.value}
                    ref={(element) => {
                      optionRefs.current[index] = element;
                    }}
                    type="button"
                    data-index={index}
                    tabIndex={tabIndex}
                    className={`option-card${isSelected ? ' is-selected' : ''}${
                      option.image ? ' option-card--with-image' : ''
                    }`}
                    role={isMulti ? 'checkbox' : 'radio'}
                    aria-checked={isSelected}
                    onClick={() => handleSelect(option.value)}
                  >
                    {option.image ? (
                      <span className={`option-card__media option-card__media--${option.value}`}>
                        <img
                          src={option.image}
                          alt={option.imageAlt ?? ''}
                          loading="lazy"
                        />
                      </span>
                    ) : null}
                    <span className="option-card__copy">
                      <strong>{option.label}</strong>
                      {option.description ? <small>{option.description}</small> : null}
                    </span>
                    <span className="option-card__indicator" aria-hidden="true">
                      {isSelected ? <Check size={14} strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="question-card__actions">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={handlePrevious}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                {step === 0 ? 'Back to Home' : 'Previous'}
              </button>
              <button className="btn btn-primary" type="button" onClick={handleNext}>
                {step === questions.length - 1
                  ? 'Get My Recommendation'
                  : 'Next'}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>

          <aside className="answer-summary panel">
            <div className="answer-summary__head">
              <div>
                <span className="eyebrow">Your answers</span>
                <h2>Fit summary</h2>
              </div>
              {hasAnyAnswer ? (
                <button
                  className="icon-button icon-button--small"
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset all questionnaire answers"
                  title="Reset answers"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <dl className="answer-summary__list">
              <div>
                <dt>Budget</dt>
                <dd>
                  {answers.budget
                    ? BUDGET_LABELS[answers.budget]
                    : 'Not selected yet'}
                </dd>
              </div>
              <div>
                <dt>Design</dt>
                <dd>
                  {answers.design
                    ? DESIGN_LABELS[answers.design]
                    : 'Not selected yet'}
                </dd>
              </div>
              <div>
                <dt>Use it for</dt>
                <dd>
                  {answers.usage.length > 0
                    ? answers.usage.map((item) => USAGE_LABELS[item]).join(' · ')
                    : 'Not selected yet'}
                </dd>
              </div>
              <div>
                <dt>Priorities</dt>
                <dd>
                  {answers.priorities.length > 0
                    ? answers.priorities
                        .map((item) => PRIORITY_LABELS[item])
                        .join(' · ')
                    : 'Not selected yet'}
                </dd>
              </div>
            </dl>

            <Notice tone="info">
              Answers and your current step are saved on this device as you go.
              Refreshing restores your selections and where you left off.
            </Notice>

            {hasAnyAnswer ? (
              <button
                className="btn btn-secondary btn-block btn-sm"
                type="button"
                onClick={handleReset}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset answers
              </button>
            ) : null}

            {hasCompleteAnswers(answers) ? (
              <Link
                className="btn btn-secondary btn-block answer-summary__result-link"
                to="/result"
              >
                View current result
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
