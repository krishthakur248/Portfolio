import React from 'react';
import { registerCommand } from '../commandRegistry.jsx';
import { getInitialActivity } from '../../services/activityService.js';
import HeatmapView from '../HeatmapView.jsx';

// All three commands share getInitialActivity(), the same call the GUI heatmaps make.
// It fetches the live data once per page load and reuses it afterwards, so running
// `github`, `leetcode` and `heatmap` back to back only hits the APIs once.

registerCommand('github', {
  description: 'GitHub contribution heatmap',
  usage: 'github',
  handler: async () => {
    const activity = await getInitialActivity();
    return <HeatmapView source="github" activity={activity} />;
  },
});

registerCommand('leetcode', {
  description: 'LeetCode submission heatmap',
  usage: 'leetcode',
  handler: async () => {
    const activity = await getInitialActivity();
    return <HeatmapView source="leetcode" activity={activity} />;
  },
});

registerCommand('heatmap', {
  description: 'GitHub and LeetCode heatmaps together',
  usage: 'heatmap',
  handler: async () => {
    const activity = await getInitialActivity();
    return (
      <div>
        <HeatmapView source="github" activity={activity} />
        <HeatmapView source="leetcode" activity={activity} />
      </div>
    );
  },
});
