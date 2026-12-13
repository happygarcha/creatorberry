#!/bin/sh
cd "$(dirname "$0")" && cat main_part1.js part2_renderer.js ../cockpit-solar/part3m_solar.js ../cockpit-solar/part5_solar.js ../cockpit-solar/part6_solar.js > main.js
