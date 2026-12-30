module('Keyboard Navigation (All)', {
    setup: function(){
        this.input = $('<input type="text">')
                        .appendTo('#qunit-fixture')
                        .datepicker({format: "dd-mm-yyyy"})
                        .focus(); // Activate for visibility checks
        this.dp = this.input.data('datepicker');
        this.picker = this.dp.picker;
    },
    teardown: function(){
        this.picker.remove();
    }
});

if (window.matchMedia && window.matchMedia('(forced-colors: active)').matches){
    test('Forced colors distinguish the selection from keyboard focus', function(){
        this.input.val('12-05-2026');
        this.dp.update();
        this.input.trigger({type: 'keydown', keyCode: 39});

        var selected = this.picker.find('.day.active'),
            focused = this.picker.find('.day.focused');
        equal(selected.text(), '12');
        equal(focused.text(), '13');
        equal(selected.css('text-decoration-line'), 'underline', 'Selection is underlined');
        equal(focused.css('outline-style'), 'solid', 'Focus is outlined');

        this.input.trigger({type: 'keydown', keyCode: 37});
        var both = this.picker.find('.day.active.focused');
        equal(both.css('text-decoration-line'), 'underline', 'Selection remains visible');
        equal(both.css('outline-style'), 'solid', 'Focus remains visible on the selected day');
    });
}

test('TAB hides picker', function(){
    var target;

    ok(this.picker.is(':visible'), 'Picker is visible');

    this.input.trigger({
        type: 'keydown',
        keyCode: 9
    });

    ok(this.picker.is(':not(:visible)'), 'Picker is hidden');
});

test('by day (right/left arrows) with daysOfWeekDisabled', function(){
    var target;

    this.input.val('04-03-2013');
    this.dp.setDaysOfWeekDisabled('0,6');
    this.dp.update();

    this.input.focus();

    // Navigation: -1 day left arrow key
    this.input.trigger({
        type: 'keydown',
        keyCode: 37
    });

    datesEqual(this.dp.viewDate, UTCDate(2013, 2, 1));
});

test('by day (right/left arrows) with datesDisabled', function(){
    var target;

    this.input.val('04-03-2013');
    this.dp.setDatesDisabled(['05-03-2013']);
    this.dp.update();

    this.input.focus();

    // Navigation: +1 day right arrow key
    this.input.trigger({
        type: 'keydown',
        keyCode: 39
    });

    datesEqual(this.dp.viewDate, UTCDate(2013, 2, 6));
});
