import test from 'node:test';
import assert from 'node:assert/strict';
import { groupReviewsByDetails } from '../src/lib/reviewGroups.js';

// Opening text of the live Google reviews, with Google's own spacing kept.
const reviews = [
  { author_name: 'Teresa Bailey', text: 'Brad has done several remodeling projects at our home.  He was great at helping us think through and offer advice on how to achieve the outcome we wanted.  We especially love our bathroom remodel and handicap shower accessibility.' },
  { author_name: 'Dan Thompson', text: 'Eight years ago Sherrye and I decided to build our custom retirement home and immediately  asked Brad to be our contractor.' },
  { author_name: 'Steve owen', text: 'We had a complete demolition of our kitchen 2022. Brad and his team of professional craftsmen then did the total remodel project.\nFrom plans to the finished product, they do it all' },
  { author_name: 'Alan Hudson', text: 'Brad and his team did an outstanding job on our two bathroom remodels. Old out dated stuff is gone and new stuff looks amazing!!' },
  { author_name: 'Alison H', text: 'We used Bradley Brown Inc. for our total home remodel and could not be happier!' },
];

const summary = (items) => Object.fromEntries(
  groupReviewsByDetails(items).map((g) => [g.projectType, g.reviews.map(({ review }) => review.author_name)]),
);

test('groups each live review under the project type it states', () => {
  assert.deepEqual(summary(reviews), {
    'Bathroom remodeling': ['Teresa Bailey', 'Alan Hudson'],
    'Custom home building': ['Dan Thompson'],
    'Kitchen remodeling': ['Steve owen'],
    'Whole-home remodeling': ['Alison H'],
  });
});

test('does not infer a project type or a location', () => {
  assert.ok(groupReviewsByDetails(reviews).every((g) => g.location === null));
  assert.deepEqual(summary([{ author_name: 'A', text: 'Great kitchen advice. We live in Madison.' }]), {
    'Project type not stated in review': ['A'],
  });
  assert.equal(groupReviewsByDetails([{ text: 'We live in Madison.' }])[0].location, null);
  assert.equal(groupReviewsByDetails([{ text: 'They built our home in Madison.' }])[0].location, 'Madison');
});

test('leaves the review text untouched', () => {
  const [group] = groupReviewsByDetails([reviews[0]]);
  assert.equal(group.reviews[0].review, reviews[0]);
});
