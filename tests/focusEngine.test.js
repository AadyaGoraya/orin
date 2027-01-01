import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMMSS,
  isValidDomain,
  normalizeDomain,
  planWorkspaceFromTask,
} from '../src/utils/focusEngine.js';

describe('planWorkspaceFromTask', () => {
  it('routes React & frontend tasks accurately', () => {
    const plan = planWorkspaceFromTask('Study React hooks for 45 mins');
    assert.equal(plan.category, 'Frontend & UI');
    assert.equal(plan.minutes, 45);
    assert.equal(plan.tabs[0].title, 'React Docs');
    assert.equal(plan.groupName, 'Study React hooks');
  });

  it('does not falsely match "ui" inside "build" for backend tasks', () => {
    const plan = planWorkspaceFromTask('Build Express REST API routes for 60 mins');
    assert.equal(plan.category, 'Backend & APIs');
    assert.equal(plan.minutes, 60);
    assert.equal(plan.tabs[0].title, 'Express Docs');
    assert.equal(plan.tabs[1].title, 'Node.js Docs');
    assert.equal(plan.tabs[2].title, 'MongoDB Manual');
    assert.ok(plan.groupName.endsWith('…'));
    assert.ok(!plan.groupName.endsWith('A'));
  });

  it('routes DSA & graph tasks to practice resources', () => {
    const plan = planWorkspaceFromTask('Write DSA notes & practice graphs for 25 mins');
    assert.equal(plan.category, 'DSA & Practice');
    assert.equal(plan.minutes, 25);
    assert.equal(plan.tabs[0].title, 'LeetCode Problems');
    assert.ok(!plan.groupName.endsWith('&'));
  });

  it('routes portfolio tasks to web.dev audit tools', () => {
    const plan = planWorkspaceFromTask('Finish portfolio polish for 30 mins');
    assert.equal(plan.category, 'Frontend & UI');
    assert.equal(plan.minutes, 30);
    assert.equal(plan.tabs[0].title, 'Web.dev Measure');
  });

  it('routes writing & history essay tasks to study tools', () => {
    const plan = planWorkspaceFromTask('Write a history essay about Rome for 15 mins');
    assert.equal(plan.category, 'Writing & Study');
    assert.equal(plan.minutes, 15);
    assert.equal(plan.tabs[0].title, 'Google Scholar');
  });

  it('routes AI & research tasks to papers/docs', () => {
    const plan = planWorkspaceFromTask('Read LLM paper for 40m');
    assert.equal(plan.category, 'AI & Research');
    assert.equal(plan.minutes, 40);
    assert.equal(plan.tabs[0].title, 'arXiv CS');
  });

  it('clamps extreme or invalid durations safely', () => {
    assert.equal(planWorkspaceFromTask('Study for 99999 mins').minutes, 25);
    assert.equal(planWorkspaceFromTask('Study for 1 min').minutes, 5);
    assert.equal(planWorkspaceFromTask('Study for 900 mins').minutes, 180);
  });

  it('handles empty or whitespace-only input gracefully', () => {
    const plan = planWorkspaceFromTask('   ');
    assert.equal(plan.task, 'Deep focus session');
    assert.equal(plan.minutes, 25);
    assert.ok(plan.tabs.length > 0);
  });
});

describe('domain helpers', () => {
  it('validates real hostnames and rejects unsafe/invalid strings', () => {
    assert.equal(isValidDomain('twitch.tv'), true);
    assert.equal(isValidDomain('https://www.news.ycombinator.com/item?id=1'), true);
    assert.equal(isValidDomain('not a url !@#'), false);
    assert.equal(isValidDomain('javascript:alert(1)'), false);
    assert.equal(isValidDomain('localhost'), false);
    assert.equal(isValidDomain(''), false);
  });

  it('normalizes URLs to bare domains', () => {
    assert.equal(normalizeDomain('https://www.YouTube.com/watch?v=123'), 'youtube.com');
    assert.equal(normalizeDomain('  x.com/home  '), 'x.com');
  });
});

describe('formatMMSS', () => {
  it('formats seconds as zero-padded MM:SS and floors negative values', () => {
    assert.equal(formatMMSS(0), '00:00');
    assert.equal(formatMMSS(65), '01:05');
    assert.equal(formatMMSS(3600), '60:00');
    assert.equal(formatMMSS(-12), '00:00');
  });
});
