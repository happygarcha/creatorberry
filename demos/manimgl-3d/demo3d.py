from manimlib import *
import numpy as np

class Demo3D(Scene):
    def construct(self):
        frame = self.frame
        frame.reorient(25, 68)
        axes = ThreeDAxes(x_range=(-5, 5), y_range=(-4, 4), z_range=(0, 4), axis_config={"stroke_width": 3})
        title = Text("3D with code: ManimGL", font_size=44).to_corner(UL)
        title.fix_in_frame()
        self.play(ShowCreation(axes), Write(title), run_time=1.6)
        # a sphere with mesh, a torus, and a parametric surface
        sphere = Sphere(radius=1.0).move_to(np.array([-3.0, 0, 1.0])).set_color(BLUE_E).set_opacity(0.85)
        mesh = SurfaceMesh(sphere, resolution=(16, 8)).set_stroke(WHITE, 1, 0.6)
        torus = Torus(r1=1.1, r2=0.35).move_to(np.array([0, 0, 0.5])).set_color(TEAL_E)
        wave = ParametricSurface(lambda u, v: np.array([u, v, 0.45 * np.sin(2 * u) * np.cos(2 * v) + 0.6]), u_range=(-1.6, 1.6), v_range=(-1.6, 1.6), resolution=(40, 40)).shift(np.array([3.2, 0, 0]))
        wave.set_color_by_xyz_func("z", min_value=0.1, max_value=1.1, colormap="viridis") if hasattr(wave, "set_color_by_xyz_func") else wave.set_color(YELLOW_E)
        self.play(FadeIn(sphere, scale=0.5), ShowCreation(mesh), run_time=1.4)
        self.play(FadeIn(torus, scale=0.5), run_time=1.0)
        self.play(FadeIn(wave, shift=UP), run_time=1.0)
        # camera orbit while the shapes move
        frame.add_updater(lambda m, dt: m.increment_theta(0.20 * dt))
        torus.add_updater(lambda m, dt: m.rotate(0.9 * dt, axis=RIGHT))
        self.wait(2.2)
        # 3D bars rising
        bars = Group()
        for i, h in enumerate([0.8, 1.6, 1.2, 2.4, 1.9, 3.0]):
            b = Cube(side_length=0.5).set_color(interpolate_color(BLUE, PINK, i / 5)).set_opacity(0.95)
            b.stretch_to_fit_depth(0.01); b.move_to(np.array([-2.5 + i * 1.0, -2.6, 0.005]))
            bars.add(b)
        self.play(FadeIn(bars, lag_ratio=0.1), run_time=0.6)
        self.play(*[b.animate.stretch_to_fit_depth(h).move_to(np.array([-2.5 + i * 1.0, -2.6, h / 2])) for i, (b, h) in enumerate(zip(bars, [0.8, 1.6, 1.2, 2.4, 1.9, 3.0]))], run_time=1.8)
        self.wait(2.0)
